# Etapa 4A — Econômicas e residenciais nas 5 eras

## Resumo

Seguindo o guia da 4.1 (`etapa-4-guia.md`), fazenda, paliçada, muralha de pedra, portões (normal e largo), mina, mina profunda e mercado passaram a mudar de material com a era do dono. Casa e Depósito já estavam prontos desde a 4.1. A forma de cada prédio continua dizendo a sua função. Só o desenho mudou: lote, vida, custo, caminhos e IA continuam iguais.

| Prédio | I | II | III | IV | V |
|---|---|---|---|---|---|
| Fazenda | estacas e corda | cerca de varas | cerca de tábuas | mureta de pedra seca | mureta de pedra lavrada com pilares |
| Paliçada | troncos com casca, tortos, corda | estacas aparadas, 2 travessas | + soco de pedra | + pontas de ferro | igual à IV |
| Muralha (III+) | — | — | pedra irregular (como antes) | blocos cinza sobre soco, ameias duplas, seteiras | pedra lavrada cor de mel, cornija |
| Portão de madeira (II+) | — | troncos (como antes) | soco de pedra, ferragens na folha | pontas de ferro, estandarte | estandarte com barra dourada |
| Portão de pedra (III+) | — | — | como antes | blocos, soco, estandarte | pedra lavrada, cornija, barra dourada |
| Mina (II+) | — | escoras de madeira | soleira de pedra, telhadinho de telha | portal de blocos, ardósia, estandarte | pedra lavrada, fecho dourado |
| Mina profunda (IV+) | — | — | — | casinha de blocos com ardósia, estandarte | casinha mais alta de pedra lavrada, cornija, remate dourado, pés de pedra no castelete |
| Mercado (II+) | balcões de madeira, toldos de pano | igual | terreiro batido, balcões rebocados, telha | praça de pedra, blocos, ardósia, mastro com estandarte | pedra lavrada e cruzeiro com remate dourado |

**Pesquisas com visual:**

- **Arado:** sulcos mais fundos e escuros, com uma leiva clara ao lado.
- **Rotação de culturas:** as fileiras alternam o trigo com uma cultura de folhas verdes baixas.
- **Correção:** a altura do trigo agora é calculada sobre a comida total da fazenda (300, 400 ou 500). Antes, com Arado, o trigo começava 33% mais alto que o normal.

**Regras mantidas:**

- A cor do time aparece na bandeirinha até a Era III e no estandarte nas Eras IV e V.
- O dourado aparece só na Era V e só em detalhes (barra do estandarte, fecho, remate). A muralha não tem dourado, porque são centenas de peças.
- Nada de animação nova dentro do cache.

## Antes e depois (`etapa-4a/`)

- `antes.jpg`: a mesma cena antes da etapa, nas Eras II e IV.
- `eras-longe.jpg`: as 5 eras no zoom 1,35.
- `perto-muralha.jpg` e `perto-eco.jpg`: as 5 eras no zoom 2,4.
- `celular.jpg`: celular de 390 px, Eras II e V.

A cena mostra todos os prédios em todas as eras, mesmo os que o jogo ainda não libera naquela era. Mina e mercado na Era I são desenhados como na II.

## O que ficou de fora

- **Seteiras** (pesquisa da Base): o efeito vale para a Base. Por isso o visual fica para a 4C, junto com a Base.
- **Seteiras desenhadas na muralha IV/V:** são só decoração da era e não indicam a pesquisa.
- **Altura da muralha:** continua 24 em todas as eras, porque a animação de reforço termina em 24 e um salto no fim ficaria feio.

## Testes

- **Vitrine das 5 eras** (desktop e celular): sem erros de página.
- **Partida real no Normal, com as 5 eras em sequência**, fazenda, mercado, poço, paliçada, muralha e portões. Foram 10 s de jogo por era, depois salvar e carregar: carregou, sem erros novos. O único aviso é a fonte bloqueada de propósito, que aparece igual na `main`.
- **Galeria da linha de base** (`linha-de-base.cjs tudo`): sem erros.
- **A mecânica não mudou.** O diff só toca em `js/render/buildings.js` e `js/render/icons.js`. Nenhum arquivo de regra, colisão, caminho ou IA foi alterado.

## Desempenho

Medição de sempre: CPU 4× mais lenta, mediana de 3 rodadas, tempo de desenho por quadro, `main` e branch medidas na mesma sessão.

| Cenário | antes | depois |
|---|---|---|
| Visão geral, zoom 0,45 | 19,4 ms | 19,1 ms |
| Construções, zoom 1,0 | 18,3 ms | 18,9 ms |
| Multidão de 188 unidades | 45,7 ms | 45,3 ms |

Na primeira versão, a cerca da fazenda era feita com caixas e o cenário de construções subiu para 22,6 ms (+24%). A fazenda fica fora do cache e é desenhada a cada quadro, então a cerca de madeira passou a ser 2 traçados por fazenda. Agora a diferença está dentro do ruído.

## Riscos e pontos fracos

- **Diferenças pequenas:**
  - Era I × II na paliçada e na cerca da fazenda.
  - Mercado IV × V visto de longe (o cruzeiro é pequeno).
  - A mina, que ocupa só 1 casa.
- **Troca de uma vez:** ao avançar de era, todas as muralhas, portões e fazendas mudam no mesmo instante, como as casas.
- **Cache:** a muralha entrou na lista de era da `buildingSig`, então o cache ganha uma variação por era. Só a era atual de cada time fica em uso.
