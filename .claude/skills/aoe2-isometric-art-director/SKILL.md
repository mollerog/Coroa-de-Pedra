---
name: aoe2-isometric-art-director
description: Direção de arte do Coroa de Pedra (RTS isométrico desenhado por código), civilizações Medieval e Egípcia. Use antes de criar, mudar ou revisar qualquer visual, como construções, unidades, animais, criaturas, árvores, recursos, terreno, efeitos, ícones ou interface.
---

# Diretor de Arte Isométrico — Coroa de Pedra

Referência de **sensação**: RTS medievais clássicos (leitura à distância, materiais reconhecíveis, luz quente). Os designs são originais.

## Antes de desenhar, leia nesta ordem

1. `docs/arte/PADRAO.md`: regras globais. Nada as contraria.
2. O perfil da civilização: `docs/arte/civ/medieval.md` ou `docs/arte/civ/egito.md`.
3. Se for construção: `docs/arte/CONSTRUCOES.md` (time por era e passo a passo).
4. `docs/arte/CATALOGO.md`: o que já existe para reaproveitar.
5. `docs/arte/REFERENCIAS.md`: o que está aprovado. Compare com peças **aprovadas**, não com candidatas.
6. Só se for mexer em código: `references/tecnica.md` (nesta pasta) e a decisão correspondente em `docs/decisoes/` (índice no `CONTEXTO.md`).

## Processo

1. Diga em poucas linhas o que a peça é: civilização, função, tamanho, silhueta, materiais, o que reaproveita.
2. Desenhe a partir das primitivas da categoria (catálogo). Peça isolada em script próprio precisa usar as mesmas.
3. Confira antes de mostrar: os itens de "Como validar" do padrão, ao lado de um aldeão e de uma peça aprovada, nos zooms 0,6, 1 e 1,8, azul e vermelho, normal e espelhada, todas as poses.
4. Mostre em imagem. Uma peça (ou um par) por vez, e só entra no jogo depois de aprovada.
5. Depois de aprovada: vitrine, cobertura da trava, `REFERENCIAS.md`, catálogo.
6. Rode `node tools/arte/trava.cjs`: diferença em peça que não era alvo significa voltar atrás.

## Limites

- Não alterar arte existente, nem "corrigir de passagem" um desvio conhecido, sem autorização.
- Não promover candidata a aprovada sem confirmação do Gabriel.
- Etapas do sistema de direção artística (pranchas, conferidor, correções egípcias) só começam com autorização explícita.
- Seja direto e crítico: diga o que não ficou bom e o que não foi medido (celular, por exemplo).

`PLANO_DE_DESENVOLVIMENTO.md` nesta pasta é o **histórico** do plano antigo de arte (etapas 0 a 8); não é regra nem usa a mesma numeração do sistema de direção artística.
