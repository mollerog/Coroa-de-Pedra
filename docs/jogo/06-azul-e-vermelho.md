# 06 · Azul e Vermelho: o que muda entre os times

**Resumo honesto:** o jogo **não tem facções**. Os dois times têm exatamente as mesmas unidades, construções, custos, números, pesquisas e eras, começam com os mesmos recursos (200 comida, 200 madeira, 100 ouro, 0 pedra), 3 aldeões e 1 Explorador, e o mapa é espelhado no terreno Justo (no Livre, sorteado com equilíbrio) para que os dois tenham os mesmos recursos por perto. O que muda é **quem controla** cada lado e algumas regras que valem só para o jogador humano ou só para a IA. Está tudo listado abaixo.

## Identidade

| | Azul | Vermelho |
|---|---|---|
| Número no código | time 0 | time 1 |
| Quem joga | você (no Debug IAs, uma IA) | sempre a IA |
| Cor | `#2f6fd6` (escura `#1d4b9a`) | `#c8372d` (escura `#86241b`) |
| Base | `keep` | `camp` ("Base inimiga") |
| Onde começa | canto de cima: casa (7, 7) no mapa de 48; nos maiores, um pouco mais longe do canto | canto oposto, espelhado: (37, 37) no mapa de 48 |
| Perder a Base | derrota | vitória sua |

## Diferenças de regra

| Regra | Azul (humano) | Vermelho (IA) |
|---|---|---|
| Bônus de coleta | nenhum (×1) | multiplica o que os aldeões entregam: Fácil ×0,75, Normal ×0,95, Difícil e modos Debug ×1,25 |
| Névoa | a sua, e pode ser desligada na tela inicial | névoa própria, sempre ligada; esquece o que viu de tropa depois de 240 s |
| Aldeão sem recurso por perto | procura até 26 casas, só no que você já viu e longe da base inimiga | procura até 18 casas; se acabou, vai até 34 e faz um Depósito lá |
| Tropa parada procura inimigo | até 6 casas | até 7 casas |
| Revide e posturas | pela postura da unidade (padrão Defensiva); andando, reage pelo alerta em marcha | as mesmas posturas e regras; atacantes (`raider`) agem como Agressiva e revidam batendo em prédio |
| Explorador | luta como tropa (revida, socorre) | **não luta**: não revida, não socorre, não conta como exército e foge |
| Máquina de cerco parada | atira só no que está ao alcance, prédio primeiro (não sai andando) | vai atrás da tropa inimiga mais perto (de 3 a 7 casas) |
| Formação | você escolhe (Solto, o padrão; Retângulo, Linha, Coluna, Caixa, Espalhada) | sempre Retângulo |
| Era máxima | V | Fácil III, Normal IV, Difícil V |
| Ataca antes da Era II | pode | nunca |
| Doca, pesca, Galés, navio de cerco e Transporte | pode usar | só nos mapas de Mar (ver [07](07-ia-e-dificuldades.md)) |
| Torre de vigia, Biblioteca | pode usar | não usa |
| Posto avançado | pode usar | Normal e Difícil (até 2, onde já coleta longe) |
| Trapaças do Debug mestre | valem (as que você marcar) | não |
| Debug Infinity (recursos sem fim, 10× mais rápido) | vale | não |
| Avisos e sons | todos ("Você está sendo atacado!", pesquisa pronta etc.) | nenhum, só alguns avisos sobre ele ("O inimigo chegou à Era…", tambores de guerra) |
| Ordens (clique, botões, derrubar, prioridade, Construtor) | sim | a IA faz as próprias decisões; não usa derrubar, prioridade nem Construtor |

## O que a IA (Vermelho) nunca faz

- **Não constrói:** Paliçada, Portão de madeira, Torre de vigia, Biblioteca. Muralha e portão de pedra ela faz só no Difícil. Torre e Balista ela faz só no Normal e no Difícil (ver [07](07-ia-e-dificuldades.md)). Doca, pesca e Galés ela faz nos mapas de Mar; nos outros, só se houver água grande com cardume a até 18 casas da Base, e aí só pesca e se defende (não ataca pelo lago). No mapa Ilhas, do Normal em diante, manda um grupo de aldeões (4 no Normal, 5 no Difícil) a uma ilha sem dono na Era III: faz um Depósito, coleta ouro e pedra e depois muda de ilha ou volta. Uma ilha por vez; se perde o grupo, evita aquela ilha por 5 minutos. A Oficina de cantaria ela só faz no Debug IAs, e a Cidadela só no Difícil e nos modos Debug (`elite` > 0), como descrito em [07-ia-e-dificuldades.md](07-ia-e-dificuldades.md).
- **Não pesquisa:** Muralhas de pedra. No Fácil, das pesquisas da cidade só faz Arado, e não usa o Ferreiro.
- O Fácil só treina Cavaleiro no Estábulo (sem Arqueiro a cavalo nem Lanceiro a cavalo).
- Pesquisas que a IA faz, por dificuldade, e o resto do comportamento: [07-ia-e-dificuldades.md](07-ia-e-dificuldades.md).

## Diferenças visuais

- Cor do time: porta e bandeirinha (Eras I a III), estandarte (Eras IV e V), telhado principal da Base, túnica das unidades (e as mangas a partir da Era III).
- A Base do Vermelho usa **pedra mais escura** que a do Azul nas Eras III a V.
- Ao selecionar algo do Vermelho, o painel escreve "(inimigo)" no nome.
- O resto do desenho é igual: os dois lados seguem a mesma regra de material por era.

## Debug IAs

No modo **Debug IAs** os dois lados são IA e você só assiste. Cada lado tem dificuldade e trapaças próprias (escolhidas no painel), e as regras da coluna "Vermelho" passam a valer para o Azul também: bônus de coleta pela dificuldade do lado, névoa da IA própria, Explorador que não luta, era máxima da dificuldade. Detalhes em [08-modos-e-controles.md](08-modos-e-controles.md).
