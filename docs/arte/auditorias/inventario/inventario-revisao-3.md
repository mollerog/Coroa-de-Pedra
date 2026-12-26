# Inventário de proteção artística: revisão 3 (proposta, não oficial)

`main` `3be9bc6` (v0.145.1). Nada foi aprovado, registrado ou alterado na classificação da trava.

## 1. Critério
1. Aprovação vale para o desenho efetivamente apresentado, na construção e era apresentadas.
2. Variação herda se for pixel idêntica, ou espelho horizontal que não prejudique orientação, composição ou elemento assimétrico relevante.
3. Cor do time, plantação, pesquisa, obra, ícone e arranjo de grupo precisam de evidência própria quando mudam o desenho.
4. Não retroage: registros 001 a 016 continuam valendo.

## 2. Números (108 peças)
| Estado | Fazenda | Egito | Total |
|---|---|---|---|
| Aprovada em conversa, sem registro formal | 9 | 18 | 27 |
| Provisória | 0 | 1 | 1 |
| Aguardando confirmação | 59 | 21 | 80 |
| Total | 68 | 40 | 108 |

Mudança desde a revisão 2: `muro/fazendas/quadra/era1` e `era5` voltaram para aguardando (11 → 9 sem registro; 57 → 59 aguardando).

**Fazenda sem registro (9):** `predio/farm/era1, era3, era5` / `t0`, `t0/dano1`, `t0/dano2`.

**Egito sem registro (18):** `egito/templo`, `egito/casa`, `eg_apophis` e `eg_sobek` `t0` `dir` e `esq` (16).
Espelho conferido: cada pose azul "esq" difere da "dir" invertida em no máximo 5 pixels de 409.600. Não vi elemento assimétrico prejudicado.

**Egito provisória (1):** `egito/colosso`.
**Egito aguardando (21):** pirâmides 3 e 5, obelisco, 16 peças vermelhas, 2 ícones. Movimento (andar, sair da areia) também não foi apresentado; não são peças da trava.

**Fazenda aguardando (59):** 18 das eras I, III, V (prancha F1); 18 das eras II e IV (F2); 12 de obra + 1 ícone (F3); 10 roças (F4).

## 3. Roças
- Bloco 3x3, eras I, III e V: na prancha, o arranjo e os estandartes/bandeirinhas parecem os da imagem B; muda a ordem das plantações. Pelo que vejo, é efeito de como a cena de teste é montada, mas não provei.
- Escada: o arranjo da trava é diferente do apresentado (na imagem B as três fazendas estão mais soltas).
- Era III: a 012 registrou 3 estandartes (quadra) e 2 (escada); hoje são 4 e 3.
- **Correção da revisão 2:** nenhuma imagem da 012 mostrava as roças. Elas entraram no registro sem evidência visual.

## 4. Registros 001 a 016: evidência a rever (preservados)
Contagem aproximada por tipo de variação que não aparece nas imagens guardadas com o registro (imagens lidas reduzidas; outras imagens enviadas na conversa podem cobrir parte). Peças pixel idênticas a uma apresentada ficaram de fora.

| Registro | A rever | O que não aparece |
|---|---|---|
| 001, 002 | 0 | |
| 003 | 3 | espelho, dano |
| 004 | 9 | espelho, dano |
| 005 | 15 | espelho, dano, pesquisas |
| 006 | 3 | espelho, dano |
| 007 | 20 | espelho, dano, pesquisas |
| 008 | 12 | espelho, dano |
| 009 | 6 | espelho, dano |
| 010 | 98 | vermelho da Era II (34), espelho, dano, pesquisas |
| 011 | 12 | vermelho, portão ferido e subindo |
| 012 | 40 | vermelho, espelho, dano, pesquisas, estados de portão, 2 roças |
| 013, 014 | 2 cada | azul espelhado e vermelho normal |
| 015 | 12 | vermelho, espelho |
| 016 | 15 | azul, espelho, dano, pesquisas |
| **Total** | **cerca de 250 de 402** | |

Atenção: nas construções o espelho do jogo corrige a luz, então não é uma inversão pura. Pela sua condição, não presumi herança.
As peças da Fazenda na 012 já foram substituídas pela v0.145.0.

## 5. Provas a preservar (nada foi copiado nem movido)
| O que | Onde está | Na main? | Outra cópia | Finalidade |
|---|---|---|---|---|
| Imagens dos registros 001-011 (34) | `arte/correcoes`, `docs/arte/aprovacoes/` | Não | Sim, pasta do projeto (34 de 34 idênticas) | Prova dos registros |
| Imagens 013-016 (4) | `docs/arte/aprovacoes/` | Sim | | Prova dos registros |
| Imagens da 012 (4) | pasta `direcao-de-arte/execucao/E3-lote7/` | Não | **Nenhuma** | Prova da 012 |
| Opção B da Fazenda (3) | pasta `portaozinho/modelo-4-lados/` | Não | **Nenhuma** | Prova das 9 da Fazenda |
| Egito 33 a 37 (5) | pasta `egito/` | Não | **Nenhuma** | Prova da casa, chefões; pirâmides, obelisco, Colosso mostrados |
| Egito 24 e 25 | `arte/correcoes`, `docs/arte/originais/egito/`, e pasta | Não | Sim | Prova do templo |
| Originais (100 arquivos) | `arte/correcoes`, `docs/arte/originais/` | Não | Parcial: os 33 do Egito conferem com a pasta; o resto não conferi | Fontes dos desenhos |
| `aprovacoes.md`, `referencias.json` | `docs/arte/` | Sim | | Registro oficial |
| Frases de aprovação em conversa | só nas conversas do projeto | Não | **Nenhuma no repositório** | Prova das 27 |
| Pranchas desta revisão (7) | pasta `auditoria-chatgpt/pranchas/` | Não | Nenhuma | Sua avaliação |

## 6. Decisões suas

### Geral (primeiro)
- G1. Fechar o critério (seção 1).
- G2. Autorizar a preservação das provas que só existem em um lugar.

### Fazenda
- A1. Estandartes das roças: manter a regra nova (4 e 3) ou voltar à 012 (3 e 2). (F4)
- A2. Blocos 3x3 das eras I, III, V: a ordem das plantações diferente impede a aprovação? (F4)
- A3. Escadas: aprovar pelo que a trava mostra ou pedir imagem nova. (F4)
- A4. Cenoura e tomate sozinhos, eras I, III, V. (F1)
- A5. Vermelho e pesquisas. (F1)
- A6. Eras II e IV inteiras. (F2)
- A7. Obra (os dois postes do portão já aparecem) e ícone. (F3)

### Construções egípcias (E1)
- C1. Pirâmides 5x5 e 3x3 com o portal novo.
- C2. Obelisco.
- C3. Colosso: segue provisório ou fecha.
- C4. Guardar as pirâmides antigas no Debug?

### Criaturas (E2, E3)
- K1. Vermelho de Apófis e Sobek.
- K2. Ícones.
- K3. Movimento: ver animação antes de aprovar.

Registro formal só depois das decisões, com sua autorização.
