# Etapa 1, complemento (só leitura; `main` em `3be9bc6`, v0.145.1)

Nada foi alterado no repositório. Os testes abaixo rodaram em cópias temporárias. O conserto da trava foi autorizado à parte e está em outra conversa; até agora nada dele chegou ao GitHub.

**Três correções ao meu relatório anterior:** as pendências são **108**, não 102 (6 construções egípcias ficavam invisíveis com a trava quebrada); os portões da Fazenda **têm** registro visual em conversa; a estátua de Anúbis **tem** aprovação.

## 1. Trava de arte

- **Falha confirmada em `3be9bc6`:** `tools/arte/trava/cena.js:22` importa `drawEgyptProp` de `egypt-art.js`; desde `919daea` a função está em `egypt-buildings.js`.
- **Trocar só o caminho não resolve** (testei). O `cena.js` serve às duas versões comparadas, e a referência `df9aa5c` não tem `egypt-buildings.js`.
- **Correção necessária:** import condicional (arquivo novo se existir, senão o antigo) e as 6 construções como peças (`pyramid` 3 e 5, `temple`, `house`, `colossus`, `obelisk`).
- **Resultado testado:** 8.049 peças, 0 erro técnico, 499 diferentes, 108 sem aprovação (saída 1), 1 min 44 s. Comparando a `main` consigo mesma: 0 diferenças (saída 0).
- **Segundo defeito:** em `referencias.json`, a família `^egito/` é "aprovada". Qualquer peça egípcia nova nasce rotulada como aprovada.
- **No CI:** checkout com `fetch-depth: 0` (a trava precisa do commit de referência), `npm ci`, Chromium, `node tools/arte/trava.cjs`. Saída 2 (ferramenta quebrada) deve sempre reprovar. Saída 1 (diferença) ficaria como aviso enquanto houver as 108 pendências. Falta um teste de sensibilidade: alterar um pixel de propósito tem de ser acusado.
- **Não verificado:** os hashes aprovados foram gerados em máquina de nuvem daqui. Se o servidor do GitHub desenhar um pixel diferente, haverá falso alarme. Só uma rodada lá responde.

## 2. As 108 peças

Comparando com `b6ce85e` (v0.143.0) dão exatamente as mesmas 108: tudo vem da v0.144.0 e da v0.145.0.

### Fazenda: 68

| Grupo | Peças | Quantidade |
|---|---|---|
| `predio/farm/era1` e `era2` | azul e vermelho, 3 plantações, 2 danos, 4 estágios de obra, pesquisas | 13 + 13 |
| `predio/farm/era3` | idem, pesquisas com alvenaria | 13 |
| `predio/farm/era4` e `era5` | azul e vermelho, 3 plantações, 2 danos, pesquisas | 9 + 9 |
| `muro/fazendas` (roças) | quadra e desencontradas, eras I a V | 10 |
| `icone/farm` | ícone | 1 |

**Autorização:** em 25/12 às 22:45 (BRT), depois de ver imagens dos portões, Gabriel escreveu: "Gostei da opção B. Pode implementar e publicar." As imagens mostravam mourões e estandartes nas **eras I, III e V**, fazenda sozinha e grupos. **Não mostravam** eras II e IV, obra, dano nem o ícone. Nada disso está em `aprovacoes.md`.

### Egípcias: 40

| Peças | Quantidade | Evidência em conversa (25/12, BRT) |
|---|---|---|
| `egito/eg_apophis` e `eg_sobek`, mais 2 ícones | 34 | "Muito bom, eu gostei dos dois. Pode seguir" (22:33). **Comprovada** |
| `egito/templo` | 1 | "Legal, tá aprovado" (15:56). **Comprovada** |
| `egito/casa` (com Anúbis) | 1 | "Ok, tá aceitável" (22:29). **Comprovada** |
| `egito/piramide/3` e `/5` | 2 | Desenho novo aprovado às 15:56; o portal mudou depois e só houve "No geral tá bom" (22:28). **Confirmar** |
| `egito/colosso` | 1 | "por enquanto, deixa assim mesmo" (22:28). **Provisória** |
| `egito/obelisco` | 1 | Sem frase específica, só "No geral tá bom". **Confirmar** |

A colocação na arena e a publicação foram autorizadas (22:30 e 22:33).

## 3. As 11 peças da Era III (aprovação 012)

| Peças (`predio/farm/era3/`) | O que mudou |
|---|---|
| `t0`, `t0/m1`, `t0/m2`, `t1`, `t1/m1`, `t1/m2`, `t0/dano1`, `t0/dano2`, `t0/pesquisas/alvenaria3` (9) | Entraram mourões e vãos de portão nos quatro lados. O estandarte continua com o mesmo desenho e no mesmo lugar |
| `muro/fazendas/quadra/era3` | Mourões; **estandartes passaram de 3 para 4 e mudaram de lugar** |
| `muro/fazendas/desencontradas/era3` | Mourões; **estandartes passaram de 2 para 3 e mudaram de lugar** |

Motivo, em `homes-art.js`: o estandarte agora acompanha cada fazenda que tem portão. A mesma regra vale para as outras eras.

## 4. Proteção egípcia

| Arquivo | Conteúdo | Situação na trava |
|---|---|---|
| `js/render/egypt-art.js` | 9 criaturas e ícones | Coberto assim que o import for consertado. As 7 antigas não mudaram. Apófis e Sobek sem registro. Só 4 poses por lado |
| `js/render/egypt-buildings.js` | 6 construções | **Sem cobertura** |
| `js/egito.js` | dados e posições da arena | Não é desenho |
| contorno de seleção das construções | | Sem cobertura |

- **Aprovação comprovada:** Guarda de khopesh, Medjai, Enfaixado, Serpopardo, Naja, Ammit, Leoa de Sekhmet, Apófis, Sobek, templo, casa com Anúbis.
- **A confirmar:** pirâmides com portal novo, obelisco, Colosso.
- **Decisão pendente:** as pirâmides antigas (aprovadas e publicadas) saíram do jogo e não estão no Debug vitrine. Foi oferecido guardá-las e não houve resposta. Continuam recuperáveis em `df9aa5c`.

## 5. Referências originais

- **Faltam na `main`:** `docs/arte/originais/` (99 arquivos e `SHA256SUMS`) e `docs/arte/aprovacoes/001` a `011`, cerca de 21 MB somados. Estão em `arte/correcoes`.
- **Não dá para copiar `originais/` inteiro:** `referencias.json` cita só 6 desses arquivos, e a pasta tem versões recusadas ou superadas (templo v2 a v4, leoa antes da v4, Colosso antes da v4, ícones A, B e C).
- **Melhor forma:** trazer por caminho, arquivo a arquivo, nunca por merge (a branch parte da v0.141.0 e mexe em código e contexto). `aprovacoes/001` a `011` podem vir inteiras. Para `originais/`, fazer antes uma lista "arquivo → peça aprovada" para Gabriel confirmar.
- **Complemento:** uma tag em `arte/correcoes` preserva tudo, sem pôr nada na `main`.
- **Lacuna:** os scripts finais de Apófis/Sobek, Anúbis virado e Colosso v4 não estão no GitHub, só na pasta do projeto. O desenho final está no código do jogo.

## 6. Branches artísticas

São 56 `arte/*`; 19 têm commits fora da `main`.

| Branch | Classificação |
|---|---|
| `arte/correcoes` (`09dfb34`) | **Preservar.** Único lugar das imagens e originais. Já contém `direcao-etapa-1` e `protecao-etapa-0` |
| `arte/direcao-etapa-1`, `protecao-etapa-0` | Redundantes enquanto `correcoes` existir. `docs/HISTORICO.md` não está na `main` |
| `arte/casa-palha-parede` | **Publicada** por inteiro |
| `era3-lote1, 2, 3, 5, 6, 7`, `sem-azul`, `portao-bandeira`, `proposta-d2-pedreira4`, `proposta-o1-cerco` | **Histórico:** o resultado aprovado está na `main` (conferido pela trava) |
| `proposta-d2-lote1`, `proposta-o2-cidadela4`, `-v2` | **Não aplicadas.** Gabriel determinou em 25/12 que nada é descartado: manter até ele decidir |
| `castelo`, `rodada-1`, `unidades-curvas` | **Histórico provável;** não conferi linha a linha |
| As outras 36 | Inteiramente contidas na `main` |

Fora de `arte/`: `feat/egito-piramides` é histórico (saiu na v0.144.0) e `compartilhar-chat` é temporária.
