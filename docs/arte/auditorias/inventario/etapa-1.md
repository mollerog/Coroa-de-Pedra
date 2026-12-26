# Etapa 1: estado do GitHub do Coroa de Pedra (só leitura, 25/12/2026, ~23h BRT)

Nada foi modificado, commitado ou integrado no repositório.

## 1. Estado atual

- **Principal:** `main`, commit `3be9bc6`, versão **v0.145.1**. A v0.145.1 (defeitos da IA e testes) entrou durante a auditoria, vinda de `fix/taverna-ia-ci`. Ela não toca em desenho (`js/render`), então a análise de arte, feita em `ecea5cd` (v0.145.0), continua valendo.
- **Publicado:** GitHub Pages com deploy concluído em `3be9bc6`; o artefato do claude.ai também está em 0.145.1. Não abri o site do Pages para conferir a tela.
- **Testes do GitHub:** em `3be9bc6` passaram na branch de origem; a rodada na `main` ainda estava em andamento, assim como a de `ecea5cd`. `b7a2ad9` (v0.142.0) falhou em 1 de 375 testes (`mercenarios.spec.mjs:64`). `main` sem proteção de branch e sem PR aberto.
- **Branches:** 197 além da `main`; 58 têm commits que não estão nela. Ter commit próprio não significa trabalho pendente: muita coisa entrou reescrita.
  - **19 de arte** (`arte/*`). A que importa é `arte/correcoes` (36 commits próprios, 15 atrás, versão 0.141.0): registros 001 a 012, imagens e originais.
  - `arte/direcao-etapa-1` (contém `arte/protecao-etapa-0`): trava e documentos de padrão.
  - `arte/casa-palha-parede`: aprovações 013 a 016, já na `main` (v0.143.0).
  - `arte/era3-lote*`, `sem-azul`, `portao-bandeira`, `proposta-d2-pedreira4`, `proposta-o1-cerco`: os commits dizem "não aprovado", mas foram aprovados depois e aplicados por `arte/correcoes`. São histórico.
  - `arte/proposta-d2-lote1`, `proposta-o2-cidadela4`, `proposta-o2-cidadela4-v2`: não aprovadas e não aplicadas.
  - `compartilhar-chat`: arquivos temporários para consulta externa; não integrar, apagar depois.
  - As demais são antigas, de funcionalidades. **Incerto:** não conferi uma a uma se todo o conteúdo delas está na `main`. Algumas batem só em parte, por exemplo `feat/pesca-viveiro-arrasto` e `fix/testes-estaveis`, provavelmente porque o código mudou depois.

## 2. Concluído e publicado

- **Aprovações 001 a 012** (`docs/arte/aprovacoes.md`): Monumento do Saber, Cerco III, Pedreira IV, estandartes da Era III, telhados sem cor do time, portões. Publicadas na v0.142.0 (`b7a2ad9`).
- **Aprovações 013 a 016:** casas da Era I, Moinho 2, Base do Vermelho. Publicadas na v0.143.0 (`b6ce85e`).
- **Conferência:** rodei `tools/arte/trava.cjs` em `b6ce85e` contra a referência `df9aa5c`. 8.011 peças; 402 diferentes, as 402 com aprovação registrada e hash idêntico; nenhuma sem aprovação e nenhum erro. Ou seja, na v0.143.0 todas as 402 peças aprovadas do registro estavam aplicadas exatamente como registradas.
- **Depois disso:** expansão egípcia de teste (v0.144.0, `919daea`), portões da Fazenda (v0.145.0, `ecea5cd`), IA e testes (v0.145.1, `3be9bc6`).
- **Documentos de padrão:** `PADRAO.md`, `CONSTRUCOES.md`, `CATALOGO.md`, `REFERENCIAS.md` e os perfis estão na `main`.

## 3. Aprovado e ainda não aplicado ou publicado

- **Desenho do jogo:** nos registros 001 a 016 não encontrei nada pendente.
- **Só em branch:** as imagens de antes e depois de 001 a 011 e os 99 originais de `docs/arte/originais/` (SHA256 conferido, todos íntegros) estão em `arte/correcoes` e não na `main`.
- **Etapa 1 da direção de arte:** `c28beb6` moveu o histórico de versões para `docs/HISTORICO.md`. Isso não chegou à `main`, onde o `CONTEXTO.md` tem cerca de 130 KB. A decisão na época foi não integrar; os documentos de padrão entraram depois (`3aaaed0`), essa limpeza não.
- **Não são aprovações pendentes:** Eras IV e V (regra de cor do time não decidida), Cidadela IV (encaixe sem proposta aprovada), lote D2 (interrompido), kit egípcio e Etapa 2 (não autorizados).

## 4. Problemas e pendências

**Graves**
1. **A trava de arte está quebrada na `main`.** `tools/arte/trava/cena.js:22` importa `drawEgyptProp`, removido de `js/render/egypt-art.js` na v0.144.0 (`919daea`). Resultado: erro técnico, nenhuma peça é comparada.
2. **A trava não roda no CI** (`.github/workflows/testes.yml`), por isso a quebra não apareceu.
3. **102 peças diferem sem aprovação registrada** em `ecea5cd`. Para medir, neutralizei o import quebrado numa cópia temporária, fora do repositório.
   - 68 são da Fazenda (portões, v0.145.0), incluindo 11 da Era III que tinham aprovação no registro 012 e agora estão diferentes. O pedido foi feito e a publicação autorizada em conversa, mas não há registro visual. Os mourões dos portões aparecem em pé junto à plantação e merecem avaliação.
   - 34 são de Apófis e Crocodilo de Sobek: aprovados em conversa, sem registro no repositório.
4. **Construções egípcias sem proteção:** `js/render/egypt-buildings.js` não aparece na trava, e as pirâmides antigas perderam a cobertura junto com `drawEgyptProp`. Para parte delas (por exemplo Anúbis de frente e obelisco) não achei frase explícita de aprovação nas notas. Tratar como **a confirmar**.

**Documentação desatualizada**
5. `aprovacoes.md`: os registros 001 a 011 e 013 a 016 ainda dizem "Publicação: não autorizada", embora estejam publicados.
6. `aprovacoes.md` na `main` referencia imagens e originais que só existem em `arte/correcoes`.
7. `CONTEXTO.md` (linha 87) ainda abre com "bandeirinha (Eras I–III)"; o item seguinte corrige a Era III. O histórico dentro dele ainda diz "aguarda aprovação" para itens já publicados (Monumentos).
8. `referencias.json` segue congelado em `df9aa5c` (v0.141.0). `PROTECAO.md` descreve a v0.141.1 como pendente em branch.

**Proteção**
9. Na v0.143.0, 3.998 peças estavam marcadas "aprovada" e 4.013 "candidata". Candidata não é referência oficial, embora a trava também acuse mudança nela.
10. Desenhos feitos fora do jogo são protegidos só por cópia e SHA256, e as cópias estão apenas em branch.

**Pendências fora da arte** (`CONTEXTO.md`, "Pendências fora da arte"; não revalidei)
11. IA sem Moinho em cerca de 4% das partidas; IA acumulando recursos; desembarque nas Ilhas falha em um mapa; barcos de pesca apertados na Doca; "aldeão não alcança a mina" não reproduzido; playtest do Fácil e zoom de pinça sem confirmação humana. Os três testes intermitentes listados ali podem ter sido resolvidos pela v0.145.1.
12. Diagnóstico provisório da tecla F8 (`setupMouseProbe`, `js/input.js`) continua no jogo.

Aguardo a avaliação antes de qualquer correção ou da Etapa 2.
