# 14 · Ideias de futuro do Gabriel

Lista única das ideias para depois. Juntada em 27/12/2026 (jogo na v0.164.0) das anotações e conversas do projeto. **Nada aqui está autorizado a programar.** Ideia nova de futuro entra neste arquivo. Quando entrar no jogo, sai daqui; quando for descartada, vai para "Descartado".

A situação de cada item vem das anotações do projeto; não foi reconferida item a item no código.

## 1. Futuro (sem data)

### Caminho longo do jogo (27/12)
1. Montar as civilizações e a luta jogador x IA.
2. Depois, jogador x jogador.
3. Depois, modo história e missões: histórico (só civilizações históricas, batalhas reais) e outros modos (histórica x mitológica).

### Civilizações
- Fantasia com base histórica; deuses e monstros não são obrigatórios; civilização "só histórica" pode enfrentar "com fantasia".
- Egito vai ser implementado (separado do medieval). Ordem: Egito pronto e testado, depois a próxima.
- Lista completa das civilizações possíveis: ver [Anexo](#anexo--civilizações-possíveis) no fim. Nenhuma além do Egito está escolhida.
- Do Egito, ainda por fazer: vínculo chefe + subchefe, balanceamento, sistema de civilização, função das construções, kit de cores e luz egípcio, Nilômetro (só se entrar economia).

### Jogo e mecânicas
- Aldeia neutra faz pedidos durante a partida (ex.: 200 de comida) e paga com tropa, ouro ou bônus.
- Decretos com preço: bônus que cobra algo (exige equilíbrio e IA saber usar).
- Mais jogadores, aliados e tributo.
- Diplomacia (alianças que mudam) e trégua negociada. Versão anotada: só a IA, perdendo, oferece ouro por ~3 min sem ataque, 1 vez por partida.
- Trégua no começo como opção da partida.
- Comércio com outros jogadores e rota de comércio (terra e mar).
- Campanha longa e editor de cenários.
- Desafios curtos com medalha.
- Gravar a partida.
- Metrópole e cartas (Age 3).
- Conselheiro ao subir de era (marcado como "sem interesse por ora"; não puxar).
- Tesouro na água, carroça que vira construção, dança, destruição física de prédios.
- Jogador construir ponte onde quiser.
- Domesticar lobo (alce, javali e outros ficaram de fora).
- Cão de caça (fase 5 da caça), só quando ele pedir.
- Versão 1.0: ele decide e avisa quando virar.

### Construções novas
- Embaixada e Porto/Estaleiro (mais para frente).
- Arsenal e Academia militar: gostou, mas precisa discutir antes (sobrepõem o Ferreiro).
- Doutrinas na Biblioteca (escolha exclusiva), só se ele pedir.
- Reaproveitar o desenho do Templo de cúpula (guardado no Debug vitrine).

### Só se o teste em partida mostrar necessidade
- Dois tipos de armadura: 2 ou 3 tropas com "resiste a flecha", sem pesquisa nova.

## 2. Esperando decisão ou aprovação

| Assunto | O que falta |
|---|---|
| Andar em formação (parte 2) | Plano aprovado, não feito: o botão Formação forma no lugar e o grupo anda guardando as vagas |
| Cor do time nas Eras IV e V | Adiado por ele; ele puxa quando quiser |
| Desempenho | Carregar civilização só quando usada (antes da 2ª civilização) e enxugar o CONTEXTO.md; o relatório novo do celular ainda não chegou |
| Peças de arte | Zoom 0,3 sem avaliação; Colosso egípcio provisório |
| Direção de arte, Etapa 2 (pranchas e conferidor) | Não autorizada |
| Rios extras no mapa médio (96) | Sem resposta |
| Desligar o peixe nos lagos do mapa Lagos | Sem resposta |
| Perfil de IA Defensiva | Ficou para uma 2ª rodada que não aconteceu |
| Portar a lista do Age 2 para a main | Só quando ele pedir (branch `docs/pendencias-age2`) |
| Nomes e números iguais aos do Age 2 | Rever se quisermos mais identidade própria |

## 3. Descartado (não propor de novo)

- **Vitórias:** por relíquias, Maravilha (virou os 3 Monumentos), tempo, pontos, Rei para proteger.
- **Ordens:** fila de ordens e patrulha (virou a escolta do Guarda).
- **Economia:** vários Centros da Cidade, moinho ou plantação sem fim, coleta sem depósito, banco/fábrica, 2 prédios para avançar de era.
- **Combate:** armadura por classe, Trabuco, flecha que erra, navio de demolição, infantaria de falange, carro de guerra, troca de arma, canhão montado.
- **Outros:** espião, balão, explorador herói/imortal, modo Tycoon, conserto sem aldeão, provocações por voz, lote de 5.
- Mapa "Só mar" (cortado). Montanhas foi substituído pelo Relevo.

## Anexo · Civilizações possíveis

Lista de planejamento de 27/12/2026: **78 civilizações em 18 grupos** (36 com fantasia, 40 só históricas, 2 só de fantasia). São possibilidades, não compromisso. 🌟 = vale fazer com mitologia. ⚔️ = só histórico. A matriz dos Polinésios é o próprio grupo e conta entre as 🌟.

| Grupo (matriz, origem) | 🌟 Com fantasia | ⚔️ Só histórico |
|---|---|---|
| **Tupi**, Brasil | Tupi, Guarani | Marajoaras, Tapuias, Palmares |
| **Egípcios**, Egito | Egito, Núbia | Etiópia |
| **Gregos**, Grécia | Gregos, Minoicos | Macedônios, Espartanos, Trácios |
| **Romanos**, Itália | Romanos, Etruscos | Bizantinos, Dácios |
| **Vikings**, Escandinávia | Vikings, Saxões | Dinamarqueses, Varegues, Godos |
| **Francos**, França | Celtas, Britânicos (Rei Arthur) | Francos, Teutões, Espanhóis |
| **Eslavos**, Leste Europeu | Eslavos | Poloneses, Boêmios |
| **Fenícios**, Líbano | Fenícios, Cartagineses | Numídios, Iberos |
| **Babilônios**, Iraque | Babilônios, Sumérios, Assírios, Persas | Hititas |
| **Sarracenos**, Arábia | Nabateus (gênios) | Sarracenos, Berberes, Turcos |
| **Mongóis**, Mongólia | nenhum | Mongóis, Hunos, Tártaros, Citas |
| **Chineses**, China | Chineses, Japoneses, Coreanos | Jurchens, Tibetanos |
| **Hindus**, Índia | Hindus, Dravidianos | Bengalis, Harapa |
| **Khmer**, Camboja | Khmer, Siameses | Birmaneses, Vietnamitas, Malaios |
| **Astecas**, México | Astecas, Maias | Olmecas |
| **Incas**, Peru | Incas, Muiscas (El Dorado), Mapuches | Chimus |
| **Malineses**, Mali | Iorubás | Malineses, Suaílis, Zimbábue, Zulus |
| **Polinésios**, Pacífico | Polinésios, Maoris, Havaianos | nenhum |

**Só fantasia** (sem povo histórico): Atlantes e Amazonas.

Ideias anotadas, sem decisão:
- Grupo brasileiro com Tupã, Anhangá, Curupira e Boitatá; história: Confederação dos Tamoios; Palmares talvez como grupo à parte. Há povos que ainda vivem essas crenças: tratar com respeito.
- Cada grupo como um panteão: a matriz define a mitologia; as próximas dividem as construções e mudam deuses, monstros e uma tropa.
- Equilíbrio entre com e sem fantasia: mesmo orçamento de força (a histórica ganha em número, cerco, economia e heróis humanos).
- Jogo medieval atual como modo "histórico" separado.

## Onde está o detalhe

- Age 1: [11-pendencias-age1.md](11-pendencias-age1.md) (conferida na v0.98.0, desatualizada em parte).
- Age 2: `13-pendencias-age2.md` na branch `docs/pendencias-age2`.
- Defeitos e pendências técnicas ficam no `CONTEXTO.md`, não aqui.
