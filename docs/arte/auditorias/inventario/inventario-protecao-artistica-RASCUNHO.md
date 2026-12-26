# Inventário de proteção artística: RASCUNHO, não oficial

Diagnóstico sobre a `main` `3be9bc6` (v0.145.1), 25/12/2026. **Aguarda aprovação do Gabriel.** Não substitui `aprovacoes.md`, `referencias.json` nem `REFERENCIAS.md`. Nada foi alterado no repositório.

## 1. Resumo

| Estado | Fazenda | Egito | Outras |
|---|---|---|---|
| Aprovada e publicada (registro formal) | 0 | 0 | 391 |
| Aprovada sem registro formal | 31 | 34 |  |
| Provisória | 0 | 1 |  |
| Aguardando confirmação | 37 | 5 |  |
| **Total** | **68** | **40** | |

"Proposta não aprovada" não entra nesta contagem porque não está no jogo (seção 6).

## 2. Critérios usados (propostos, para o Gabriel confirmar)

- **Registro formal:** entrada em `aprovacoes.md` ou família "aprovada" em `referencias.json`.
- **Sem registro formal:** há frase do Gabriel em conversa sobre aquele desenho, visto em imagem, mas nada no repositório.
- Uma aprovação vale por construção **e era**. Dentro da era vista, cobre cor do time, plantação, dano e pesquisas, como nos registros 001 a 016. Obra e ícone ficam à parte.
- Todas as 108 peças dos itens 3 e 4 **já estão publicadas**, seja qual for o estado.

### Códigos de evidência (25/12, BRT)

| Código | Evidência |
|---|---|
| F1 | 22:45, "Gostei da opção B. Pode implementar e publicar.", depois de imagens das eras I, III e V (fazenda sozinha e grupos) |
| F2 | Era II ou IV: a mecânica foi autorizada, mas o desenho dessa era não foi mostrado |
| F3 | Estágio de obra não foi mostrado |
| F4 | Ícone não foi mostrado |
| F5 ★ | Conjunto da Era III com **estandartes em outro número e lugar** que na aprovação 012. As imagens da opção B mostravam estandartes nos portões, mas a mudança não foi explicada |
| E1 | 22:33, "Muito bom, eu gostei dos dois. Pode seguir" |
| E2 | 15:56, "Legal, tá aprovado" |
| E3 | 22:29, "Ok, tá aceitável" (casa com Anúbis virado) |
| E4 | 22:28, "O Colosso, por enquanto, deixa assim mesmo" |
| E5 | Desenho aprovado às 15:56; o portal mudou depois e só houve "No geral tá bom" (22:28) |
| E6 | Nenhuma frase específica; só "No geral tá bom" (22:28) |
| E7 | Ícone de Apófis e de Sobek: não foi mostrado |
| altera 012 / 004… | A peça tinha registro formal com outra aparência; o registro continua preservado e vale para a versão anterior |

### ★ As 2 peças em destaque (aprovação 012 preservada)

| Peça | Aprovado em 012 | No jogo hoje |
|---|---|---|
| `muro/fazendas/quadra/era3` | 3 estandartes | 4 estandartes, em outros lugares |
| `muro/fazendas/desencontradas/era3` | 2 estandartes | 3 estandartes, em outros lugares |

Causa: o estandarte passou a acompanhar cada fazenda com portão (`js/render/homes-art.js`). Outras 9 peças da aprovação 012 (fazenda sozinha da Era III) ganharam mourões, sem mudar o estandarte.

**Outras aprovações antigas atingidas:** as 10 roças estavam na família "Fazendas encostadas", aprovada em 23/12. As peças de obra e dano estavam na família da Rodada 12.

## 3. Fazenda: 68 peças

| # | Peça | Estado | Evidência |
|---|---|---|---|
| 1 | `predio/farm/era1/t0` | Aprovada sem registro formal | F1 |
| 2 | `predio/farm/era1/t0/m1` | Aprovada sem registro formal | F1 |
| 3 | `predio/farm/era1/t0/m2` | Aprovada sem registro formal | F1 |
| 4 | `predio/farm/era1/t1` | Aprovada sem registro formal | F1 |
| 5 | `predio/farm/era1/t1/m1` | Aprovada sem registro formal | F1 |
| 6 | `predio/farm/era1/t1/m2` | Aprovada sem registro formal | F1 |
| 7 | `predio/farm/era1/t0/dano1` | Aprovada sem registro formal | F1 |
| 8 | `predio/farm/era1/t0/dano2` | Aprovada sem registro formal | F1 |
| 9 | `predio/farm/era1/t0/obra0.08` | Aguardando confirmação | F3 |
| 10 | `predio/farm/era1/t0/obra0.45` | Aguardando confirmação | F3 |
| 11 | `predio/farm/era1/t0/obra0.68` | Aguardando confirmação | F3 |
| 12 | `predio/farm/era1/t0/obra0.93` | Aguardando confirmação | F3 |
| 13 | `predio/farm/era1/t0/pesquisas` | Aprovada sem registro formal | F1 |
| 14 | `predio/farm/era2/t0` | Aguardando confirmação | F2 |
| 15 | `predio/farm/era2/t0/m1` | Aguardando confirmação | F2 |
| 16 | `predio/farm/era2/t0/m2` | Aguardando confirmação | F2 |
| 17 | `predio/farm/era2/t1` | Aguardando confirmação | F2 |
| 18 | `predio/farm/era2/t1/m1` | Aguardando confirmação | F2 |
| 19 | `predio/farm/era2/t1/m2` | Aguardando confirmação | F2 |
| 20 | `predio/farm/era2/t0/dano1` | Aguardando confirmação | F2 |
| 21 | `predio/farm/era2/t0/dano2` | Aguardando confirmação | F2 |
| 22 | `predio/farm/era2/t0/obra0.08` | Aguardando confirmação | F3 |
| 23 | `predio/farm/era2/t0/obra0.45` | Aguardando confirmação | F3 |
| 24 | `predio/farm/era2/t0/obra0.68` | Aguardando confirmação | F3 |
| 25 | `predio/farm/era2/t0/obra0.93` | Aguardando confirmação | F3 |
| 26 | `predio/farm/era2/t0/pesquisas` | Aguardando confirmação | F2 |
| 27 | `predio/farm/era3/t0` | Aprovada sem registro formal | F1 · altera 012 |
| 28 | `predio/farm/era3/t0/m1` | Aprovada sem registro formal | F1 · altera 012 |
| 29 | `predio/farm/era3/t0/m2` | Aprovada sem registro formal | F1 · altera 012 |
| 30 | `predio/farm/era3/t1` | Aprovada sem registro formal | F1 · altera 012 |
| 31 | `predio/farm/era3/t1/m1` | Aprovada sem registro formal | F1 · altera 012 |
| 32 | `predio/farm/era3/t1/m2` | Aprovada sem registro formal | F1 · altera 012 |
| 33 | `predio/farm/era3/t0/dano1` | Aprovada sem registro formal | F1 · altera 012 |
| 34 | `predio/farm/era3/t0/dano2` | Aprovada sem registro formal | F1 · altera 012 |
| 35 | `predio/farm/era3/t0/obra0.08` | Aguardando confirmação | F3 |
| 36 | `predio/farm/era3/t0/obra0.45` | Aguardando confirmação | F3 |
| 37 | `predio/farm/era3/t0/obra0.68` | Aguardando confirmação | F3 |
| 38 | `predio/farm/era3/t0/obra0.93` | Aguardando confirmação | F3 |
| 39 | `predio/farm/era3/t0/pesquisas/alvenaria3` | Aprovada sem registro formal | F1 · altera 012 |
| 40 | `predio/farm/era4/t0` | Aguardando confirmação | F2 |
| 41 | `predio/farm/era4/t0/m1` | Aguardando confirmação | F2 |
| 42 | `predio/farm/era4/t0/m2` | Aguardando confirmação | F2 |
| 43 | `predio/farm/era4/t1` | Aguardando confirmação | F2 |
| 44 | `predio/farm/era4/t1/m1` | Aguardando confirmação | F2 |
| 45 | `predio/farm/era4/t1/m2` | Aguardando confirmação | F2 |
| 46 | `predio/farm/era4/t0/dano1` | Aguardando confirmação | F2 |
| 47 | `predio/farm/era4/t0/dano2` | Aguardando confirmação | F2 |
| 48 | `predio/farm/era4/t0/pesquisas/alvenaria3` | Aguardando confirmação | F2 |
| 49 | `predio/farm/era5/t0` | Aprovada sem registro formal | F1 |
| 50 | `predio/farm/era5/t0/m1` | Aprovada sem registro formal | F1 |
| 51 | `predio/farm/era5/t0/m2` | Aprovada sem registro formal | F1 |
| 52 | `predio/farm/era5/t1` | Aprovada sem registro formal | F1 |
| 53 | `predio/farm/era5/t1/m1` | Aprovada sem registro formal | F1 |
| 54 | `predio/farm/era5/t1/m2` | Aprovada sem registro formal | F1 |
| 55 | `predio/farm/era5/t0/dano1` | Aprovada sem registro formal | F1 |
| 56 | `predio/farm/era5/t0/dano2` | Aprovada sem registro formal | F1 |
| 57 | `predio/farm/era5/t0/pesquisas/alvenaria3` | Aprovada sem registro formal | F1 |
| 58 | `muro/fazendas/quadra/era1` | Aprovada sem registro formal | F1 |
| 59 | `muro/fazendas/desencontradas/era1` | Aprovada sem registro formal | F1 |
| 60 | `muro/fazendas/quadra/era2` | Aguardando confirmação | F2 |
| 61 | `muro/fazendas/desencontradas/era2` | Aguardando confirmação | F2 |
| 62 | `muro/fazendas/quadra/era3` | Aguardando confirmação | F5 ★ · altera 012 |
| 63 | `muro/fazendas/desencontradas/era3` | Aguardando confirmação | F5 ★ · altera 012 |
| 64 | `muro/fazendas/quadra/era4` | Aguardando confirmação | F2 |
| 65 | `muro/fazendas/desencontradas/era4` | Aguardando confirmação | F2 |
| 66 | `muro/fazendas/quadra/era5` | Aprovada sem registro formal | F1 |
| 67 | `muro/fazendas/desencontradas/era5` | Aprovada sem registro formal | F1 |
| 68 | `icone/farm` | Aguardando confirmação | F4 |

## 4. Egito: 40 peças

| # | Peça | Estado | Evidência |
|---|---|---|---|
| 1 | `egito/piramide/3` | Aguardando confirmação | E5 |
| 2 | `egito/piramide/5` | Aguardando confirmação | E5 |
| 3 | `egito/templo` | Aprovada sem registro formal | E2 |
| 4 | `egito/casa` | Aprovada sem registro formal | E3 |
| 5 | `egito/colosso` | Provisória | E4 |
| 6 | `egito/obelisco` | Aguardando confirmação | E6 |
| 7 | `egito/eg_apophis/t0/dir/parado` | Aprovada sem registro formal | E1 |
| 8 | `egito/eg_apophis/t0/dir/anda` | Aprovada sem registro formal | E1 |
| 9 | `egito/eg_apophis/t0/dir/golpe` | Aprovada sem registro formal | E1 |
| 10 | `egito/eg_apophis/t0/dir/pronto` | Aprovada sem registro formal | E1 |
| 11 | `egito/eg_apophis/t0/esq/parado` | Aprovada sem registro formal | E1 |
| 12 | `egito/eg_apophis/t0/esq/anda` | Aprovada sem registro formal | E1 |
| 13 | `egito/eg_apophis/t0/esq/golpe` | Aprovada sem registro formal | E1 |
| 14 | `egito/eg_apophis/t0/esq/pronto` | Aprovada sem registro formal | E1 |
| 15 | `egito/eg_apophis/t1/dir/parado` | Aprovada sem registro formal | E1 |
| 16 | `egito/eg_apophis/t1/dir/anda` | Aprovada sem registro formal | E1 |
| 17 | `egito/eg_apophis/t1/dir/golpe` | Aprovada sem registro formal | E1 |
| 18 | `egito/eg_apophis/t1/dir/pronto` | Aprovada sem registro formal | E1 |
| 19 | `egito/eg_apophis/t1/esq/parado` | Aprovada sem registro formal | E1 |
| 20 | `egito/eg_apophis/t1/esq/anda` | Aprovada sem registro formal | E1 |
| 21 | `egito/eg_apophis/t1/esq/golpe` | Aprovada sem registro formal | E1 |
| 22 | `egito/eg_apophis/t1/esq/pronto` | Aprovada sem registro formal | E1 |
| 23 | `egito/eg_sobek/t0/dir/parado` | Aprovada sem registro formal | E1 |
| 24 | `egito/eg_sobek/t0/dir/anda` | Aprovada sem registro formal | E1 |
| 25 | `egito/eg_sobek/t0/dir/golpe` | Aprovada sem registro formal | E1 |
| 26 | `egito/eg_sobek/t0/dir/pronto` | Aprovada sem registro formal | E1 |
| 27 | `egito/eg_sobek/t0/esq/parado` | Aprovada sem registro formal | E1 |
| 28 | `egito/eg_sobek/t0/esq/anda` | Aprovada sem registro formal | E1 |
| 29 | `egito/eg_sobek/t0/esq/golpe` | Aprovada sem registro formal | E1 |
| 30 | `egito/eg_sobek/t0/esq/pronto` | Aprovada sem registro formal | E1 |
| 31 | `egito/eg_sobek/t1/dir/parado` | Aprovada sem registro formal | E1 |
| 32 | `egito/eg_sobek/t1/dir/anda` | Aprovada sem registro formal | E1 |
| 33 | `egito/eg_sobek/t1/dir/golpe` | Aprovada sem registro formal | E1 |
| 34 | `egito/eg_sobek/t1/dir/pronto` | Aprovada sem registro formal | E1 |
| 35 | `egito/eg_sobek/t1/esq/parado` | Aprovada sem registro formal | E1 |
| 36 | `egito/eg_sobek/t1/esq/anda` | Aprovada sem registro formal | E1 |
| 37 | `egito/eg_sobek/t1/esq/golpe` | Aprovada sem registro formal | E1 |
| 38 | `egito/eg_sobek/t1/esq/pronto` | Aprovada sem registro formal | E1 |
| 39 | `icone/eg_apophis` | Aguardando confirmação | E7 |
| 40 | `icone/eg_sobek` | Aguardando confirmação | E7 |

## 5. Demais peças identificadas

### 5.1 Aprovadas e publicadas
- Registros 001 a 016: lista completa no anexo.
- Famílias marcadas "aprovada" em `referencias.json` (frase de aprovação anotada lá): casa de palha; obra, dano e ruína; relíquias, baús, Monge com relíquia e Capela com relíquias; segundo Moinho; fazendas encostadas (ver ★); construções das rodadas 2 a 11; paliçada, muralha e portões; aldeão, Lanceiro, Espadachim, Arqueiro e Cavaleiro básicos; Templário; Sacerdote; Machadeiro, Fundeiro, Paveseiro e Montante; Bandidos e recrutados; Aríete; Barco de pesca, Galé e Navio de fogo; 10 animais; árvores e recursos; menu e telas.
- Egito na arena: Guarda de khopesh, Medjai, Enfaixado, Serpopardo, Naja, Ammit e Leoa de Sekhmet. As pirâmides antigas dessa família saíram do jogo.
- Essas famílias foram listadas como estão no arquivo. **Não revalidei cada frase** contra a conversa.

### 5.2 Provisória
- Tiros e efeitos: "vamos manter assim por enquanto" (23/12).

### 5.3 Aguardando confirmação (famílias "candidata": publicadas, sem frase sobre o desenho)
Casa (modelos e Eras II a V), Depósito e Fazenda; Castelo nas 5 eras; Casa das Feras com pátio; Taverna; carrinho e carroça; Aldeã; bonecos de longe; demais tropas, níveis evoluídos e animais domados; navio de cerco e Transporte; coelho, gazela, alce, camelo, ovelha, cabra e crocodilo; bandido rendido; toco; aldeias neutras; chão, água, platôs e rampas; ícones; desenhos antigos guardados.
Atenção: parte das peças dessas famílias ganhou registro formal nos itens 001 a 016; nesses casos vale o registro.

## 6. Propostas não aprovadas (fora do jogo)

| Proposta | Situação | Onde está |
|---|---|---|
| Lote D2: bandeirinha na Pedreira profunda V e no Poço de ouro IV e V | Interrompido pelo Gabriel | `arte/proposta-d2-lote1` |
| Cidadela IV, encaixe da rampa (propostas 1 a 7 e recomeço) | Recusadas ou sem resposta | `arte/proposta-o2-cidadela4`, pasta do projeto `direcao-de-arte/execucao/O2-*` |
| Cidadela IV, barril no encaixe | Sem aprovação | `arte/proposta-o2-cidadela4-v2` |
| Cor do time nas Eras IV e V | Proposta escrita, não aprovada | `docs/arte/CONSTRUCOES.md`, seção 2 |
| Faixa na cumeeira (87 combinações) | Descartada como obrigação | `direcao-de-arte/execucao/D2-levantamento` |
| Egito: templos de pilonos | Recusados ("pode descartar") | `arte/correcoes`, `originais/egito/` |
| Egito: versões anteriores de Leoa, Colosso, Anúbis e figuras; templo com paredes inclinadas | Superadas ou não adotadas | pasta do projeto `egito/` |

## 7. Referências visuais

### 7.1 Na `main`
`docs/arte/aprovacoes/013` a `016`.

### 7.2 A recuperar de `arte/correcoes`
- `docs/arte/aprovacoes/001` a `011` (34 imagens).
- `docs/arte/originais/` (99 arquivos e `SHA256SUMS`). Inclui versões recusadas; precisa de triagem antes de ir para a `main`.

### 7.3 Só na pasta do projeto (fora do GitHub, maior risco)
| Assunto | Arquivos |
|---|---|
| Aprovação 012 | `direcao-de-arte/execucao/E3-lote7/` (4 imagens) |
| Portões da Fazenda | `portaozinho/modelo-4-lados/era1.png`, `era3.png`, `era5.png`; `portaozinho/final-v0145.png` |
| Apófis e Sobek | `egito/37-apofis-e-crocodilo.png` |
| Templo | `egito/25-templo-terracos-v2.png` (também na branch) |
| Casa e Anúbis | `egito/36-anubis-virado.png` |
| Pirâmides (portal novo) | `egito/33-adequacao-piramides.png` |
| Colosso | `egito/34-adequacao-casa-colosso.png` |
| Obelisco | `egito/35-obelisco.png` |
| Criaturas | `egito/5-guarda-khopesh.png` a `egito/9-naja.png`, `13` a `16` |

Não existe imagem de aprovação para as eras II e IV, a obra e o ícone da Fazenda. Elas podem ser geradas com a trava sem alterar o repositório.

## 8. O que preservar

| Branch | Motivo |
|---|---|
| `arte/correcoes` | Único lugar no GitHub das imagens 001 a 011 e dos originais |
| `arte/direcao-etapa-1`, `arte/protecao-etapa-0` | Contidas em `arte/correcoes`; manter enquanto não houver tag ou cópia |
| `arte/proposta-d2-lote1`, `proposta-o2-cidadela4`, `proposta-o2-cidadela4-v2` | Únicas com as propostas não aplicadas |
| `compartilhar-chat` | Temporária; apagar só quando o Gabriel pedir |
| Demais `arte/*` e `feat/egito-piramides` | Histórico. Por causa da regra "nada é descartado" (25/12), não apagar sem ordem |

## 9. Decisões que dependem do Gabriel

1. **Estandartes das roças:** manter a regra nova (um por fazenda com portão) ou voltar às posições da aprovação 012?
2. **Fazenda não vista** (eras II e IV, obra e ícones, inclusive os de Apófis e Sobek): aprovar ou ajustar, depois de ver as imagens.
3. **Registrar formalmente** as peças "sem registro" (31 da Fazenda e 34 egípcias)?
4. **Pirâmides com portal novo, obelisco e Colosso:** aprovar, ajustar ou manter provisório?
5. **Pirâmides antigas:** colocar no Debug vitrine ou não?
6. **Critério da seção 2** (o que uma aprovação por era cobre): confirmar.
7. **Cor do time nas Eras IV e V.**
8. **Cidadela IV e lote D2:** retomar ou encerrar (sem apagar)?
9. **Famílias candidatas** (5.3): quais revisar primeiro?
10. **Preservação:** copiar imagens e originais aprovados para a `main`, criar tag em `arte/correcoes`, ou ambos?

## Anexo: as 391 peças com registro formal ainda iguais ao aprovado

**001** (8 peças)

- `predio/mon_saber/era5`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `icone/mon_saber`: (base)

**003** (7 peças)

- `predio/deepquarry/era4`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**004** (21 peças)

- `predio/house/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/store/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/barracks/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**005** (26 peças)

- `predio/keep/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/house/era3`: t0/m1, t0/m1/espelho, t0/m2, t0/m2/espelho, t1/m1, t1/m1/espelho, t1/m2, t1/m2/espelho
- `predio/store/era3`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho
- `predio/sawmill/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**006** (7 peças)

- `predio/market/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**007** (42 peças)

- `predio/archery/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/stable/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/blacksmith/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/masonry/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/mill/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/dock/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**008** (28 peças)

- `predio/siege/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/tavern/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/library/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/chapel/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**009** (15 peças)

- `predio/fold/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3, t0/guardados
- `predio/corral/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3

**010** (117 peças)

- `predio/keep/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/keep/era4`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/keep/era5`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/house/era2`: t0, t0/espelho, t0/m1, t0/m1/espelho, t0/m2, t0/m2/espelho, t1, t1/espelho, t1/m1, t1/m1/espelho, t1/m2, t1/m2/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/house/era5`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/store/era2`: t0, t0/espelho, t0/m1, t0/m1/espelho, t1, t1/espelho, t1/m1, t1/m1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/barracks/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/archery/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/blacksmith/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/camp/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/tavern/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/market/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/sawmill/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/dock/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/fold/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas

**011** (24 peças)

- `muro/palisade/reta`: era1/t0, era1/t0/aberto, era1/t0/ferido, era1/t0/alvenaria, era1/t0/subindo, era1/t1, era2/t0, era2/t0/aberto, era2/t0/ferido, era2/t0/alvenaria, era2/t0/subindo, era2/t1
- `muro/palisade/diagonal`: era1/t0, era1/t0/aberto, era1/t0/ferido, era1/t0/alvenaria, era1/t0/subindo, era1/t1, era2/t0, era2/t0/aberto, era2/t0/ferido, era2/t0/alvenaria, era2/t0/subindo, era2/t1

**012** (51 peças)

- `predio/outpost/era2`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas
- `predio/tower/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/mine/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3, t0/stone
- `predio/watch/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `muro/palisade/reta`: era3/t0, era3/t0/aberto, era3/t0/ferido, era3/t0/alvenaria, era3/t0/subindo, era3/t1
- `muro/palisade/diagonal`: era3/t0, era3/t0/aberto, era3/t0/ferido, era3/t0/alvenaria, era3/t0/subindo, era3/t1
- `muro/wall/reta`: era3/t0, era3/t0/aberto, era3/t0/ferido, era3/t0/alvenaria, era3/t1
- `muro/wall/diagonal`: era3/t0, era3/t0/aberto, era3/t0/ferido, era3/t0/alvenaria, era3/t1

**013** (4 peças)

- `predio/house/era1`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho

**014** (4 peças)

- `predio/house/era1`: t0/m2, t0/m2/espelho, t1/m2, t1/m2/espelho

**015** (16 peças)

- `predio/mill/era3`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho
- `predio/mill/era2`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho
- `predio/mill/era4`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho
- `predio/mill/era5`: t0/m1, t0/m1/espelho, t1/m1, t1/m1/espelho

**016** (21 peças)

- `predio/camp/era3`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/camp/era4`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
- `predio/camp/era5`: t0, t0/espelho, t1, t1/espelho, t0/dano1, t0/dano2, t0/pesquisas/alvenaria3
