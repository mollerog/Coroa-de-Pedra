# 08 · Modos de jogo e controles

## Campanha

A missão 1, **A fronteira** (Vau do Salgueiro), em três dificuldades. Mapa fixo de 48 casas, igual em toda partida. Começa com a Base a 60% da vida, 3 aldeões e o Explorador; vai até a Era II. O inimigo não tem economia: guardas no acampamento e duas incursões, em horários que mudam com a dificuldade. Vence quem derruba o acampamento; perde se a Base cair. O save da missão é separado do da partida comum, e o progresso fica só no aparelho.

| Dificuldade | 1ª incursão | 2ª incursão | Guardas |
|---|---|---|---|
| Fácil | 10 min: 2 lanceiros | 18 min: 3 lanceiros | 3 lanceiros |
| Normal | 9 min: 3 lanceiros | 16 min: 4 lanceiros, 2 arqueiros | 3 lanceiros, 2 arqueiros |
| Difícil | 7 min: 4 lanceiros, 1 arqueiro | 12 min: 6 lanceiros, 3 arqueiros | 5 lanceiros, 3 arqueiros |

A missão 2, **As águas do Nilo**, abre depois de vencer a 1. Você joga com o Egito num mapa fixo do Nilo de 96 casas, começa na Era II com a Base, o Porto, 5 camponeses, o Batedor e 5 soldados, e vai até a Era III. O inimigo é roteirizado: três ataques de Galés e tropas, guardas no acampamento e num armazém. Objetivos: 3 barcos de pesca, Era III e 10 soldados, repelir os ataques, tomar o acampamento; secundário: recuperar a carga (+250 ouro, +200 madeira). Perde se a Base ou o Porto caírem. Dados em `js/campanha/m2.js`.

## Tela inicial

**Nova partida** abre o **Tipo de partida**: **Contra o computador** (leva às opções abaixo), **Arena** (começa direto: o antigo Debug expansão, com Guarda de khopesh, Arqueiro medjai e as demais tropas egípcias e as medievais de terra, que você coloca no lado que quiser; sem IA, sem economia e sem save; recomeça pela barra de cima ou pela pausa) **Campanha** ("O Passo entre os Reinos", ver abaixo) e **Missões**, **Desafios** e **PVP**, que ainda não existem e mostram "Em breve". Em "Jogar de novo" e "Opções" do fim da partida nada muda.

Escolhe-se o **modo** (dificuldade), o **tamanho do mapa** (Pequeno 48, Médio 96, Grande 192), o **tipo de mapa** (Lagos, o mapa de sempre; Planície, aberta, com poucas poças, cerca de 4% de água e mata esparsa; Deserto, chão de areia, quase sem água, recursos poucos e mais longe; Rio, um rio com meandros no meio do mapa, entre as bases, com pontes já prontas; Relevo, com platôs de um ou dois níveis, paredões, rampas e bônus de altura no combate; Floresta densa, mata fechada com poucas passagens e clareiras de ouro escondidas; Nilo, um rio largo com savana e deserto, zebras, hipopótamos e um crocodilo alfa; **Mar**, com a forma sorteada a cada partida; e **Ilhas**, cada Base na sua ilha) e o terreno (Justo/Livre). Na seção recolhível **Regras da partida** ficam a **névoa**, a caça, os animais agressivos, as relíquias e as aldeias neutras; fechada, o título diz o que está fora do padrão. Também dá para **continuar** a partida salva.

## Modos

| Modo | O que é |
|---|---|
| Fácil | IA lenta (coleta ×0,75), até Era III, ataques pequenos com aviso de 30 s ("tambores de guerra") |
| Normal | IA equilibrada (×0,95), até Era IV, reage ao seu exército em 60% das vezes |
| Difícil | IA forte (×1,25), até Era V, ataques grandes e frequentes, reage em 90% |
| Debug | IA evolui como no Difícil, mas **nunca ataca**: só defende. Para testar |
| Debug Infinity | igual ao Debug, e você tem recursos sem fim e faz tudo **10× mais rápido** (era, pesquisa, treino, obra) |
| Debug mestre | IA joga como no Difícil; ao começar, você marca as trapaças que valem para você |
| Debug inimigo pronto | O Vermelho começa na Era V, com cidade murada, 20 aldeões e todas as tropas de terra; nunca ataca, só se defende e repõe as perdas. Você tem recursos sem fim, treino, obra e pesquisa imediatos, coleta 10×, árvores no 1º golpe e população sem casas. Grava o relatório de desempenho. Sempre no mapa Médio. No menu dele há o **Teste automático da batalha** (uns 5 min): repete a mesma batalha comparando o jeito antigo e o novo de desenhar os bonecos e dá um relatório para copiar; não mexe na partida salva |
| Debug IAs | duas IAs jogam entre si e você só assiste |
| Debug civilizações (escondido: 6 toques na coroa do Tipo de partida; Medieval, Egito e Grécia) | vitrine com todos os prédios (também os que a era ainda não libera) em fileiras Azul e Vermelho, de frente e espelhados, sem IA e sem save; barra com Eras I–V, Só da era, Pesquisas (liga as pesquisas com visual), Obra (55%), Dano (inteiro, 70%, 35%, ruína), Construções, Recursos (árvores, jazidas, frutas, cardume), Unidades, Animais e Navios (cada um em cada pose que o desenho tem, travados e com rótulo; Movimento solta a animação no lugar), Designs antigos (desenhos trocados ou guardados, com nome e versão; as construções de antes do redesenho e a Catedral de cúpula), Barcos antigos e recursos e árvores antigos (os de antes da v0.113.0) |
| Tutorial | botão no menu (e oferta na primeira abertura): partida guiada em 10 passos no mapa pequeno fixo, sem IA de verdade; não salva e não apaga o save |

**Civilização de cada lado** (no topo do menu Debug): Medieval ou Egito para o Azul e para o Vermelho. Vale no Debug, Debug Infinity, Debug mestre, Debug IAs e Debug inimigo pronto; nas outras partidas os dois são medievais. Há um aviso no começo e uma linha na pausa. O Egito **não tem** Besteiro, Arcabuzeiro, Lanceiro a cavalo, Bombarda, Balista, Taverna, Cercado nem Doca (nas Ilhas ele não atravessa). Na Casa das Feras ele doma leão, urso e leopardo (a pantera do Egito) e não doma tigre. No resto joga com os números do Medieval e muda os **nomes** de tropas e construções (lista em `js/civ.js`; o que não está lá mantém o nome medieval) os **ícones** e os **desenhos** das 10 tropas egípcias que já têm arte. Aldeão, batedor, sumo sacerdote, cerco, construções, textos de ajuda, pesquisas e eras continuam medievais. Vai no save e o Recomeçar a repete.

**Ferramentas de teste de desempenho** ficam escondidas: Debug inimigo pronto, Debug desempenho, os botões de copiar relatório e o medidor na tela. Para mostrar ou esconder, toque 7 vezes seguidas no número da versão, no menu inicial (vale só naquele aparelho).

### Caça nos modos

Em Nova partida, nas Regras da partida, há **Caça** (Nenhuma, Pouca, Normal, Muita) e a caixa "Animais agressivos". Tutorial, Debug IAs e Debug vitrine não geram animais (a vitrine só desenha). No Debug mestre, o menu de pausa tem "Caça (Debug mestre)" para gerar bichos e matar todos. Ver [10-caca.md](10-caca.md). A caixa **Relíquias** liga os baús (não valem no Tutorial). Ver [12-reliquias.md](12-reliquias.md).

### Trapaças do Debug mestre

Recursos infinitos · treino imediato · construção imediata (quando o aldeão começa) · pesquisas e eras imediatas · coleta 10× mais rápida · árvores, frutas, jazidas de ouro, jazidas de pedra ou Fazendas acabam no primeiro golpe · inimigo não ataca · população sem casas (vale o teto do mapa). Ficam salvas com a partida e só valem para você. A última escolha é lembrada.

### Debug IAs

- Cada lado (Azul e Vermelho) tem dificuldade (Fácil, Normal ou Difícil), jeito de jogar e trapaças próprias.
- Jeito de jogar (`AI_STYLES`): **Equilibrada** (a IA de sempre) ou **Agressiva** (até 20 aldeões, ataca a partir de 3 min com quase todo o exército numa leva só, a cada 30–60 s, procura tropa e aldeões mais longe e recua tarde).
- Neste modo as IAs fazem torres (`AI_TOWER`): depois de ver perigo perto ou a partir da Era III, perto da Base e das minas/depósitos em uso. Equilibrada: 3 Torres + 1 Balista (Era IV); Agressiva: 1 Torre. Na partida normal a IA ainda não faz torres.
- Com qualquer trapaça de aceleração (recursos infinitos, treino, construção, pesquisa, coleta ou população), o lado sobe os tetos: 30 aldeões, exército 60, Era V, Ferraria 3.
- Névoa: nenhuma, a do Azul ou a do Vermelho. Velocidade 1×, 2×, 4× ou 8×. Placar no alto.
- Você não dá ordens; os avisos falam em "Azul" e "Vermelho". Esse modo **não salva** e não apaga o save que existe.

## Fim da partida

Mostra **O que pesou** (até 3 fatos medidos: exército com mais que o dobro do outro por 1 min ou mais, 8 ou mais aldeões perdidos de diferença, muitas tropas mortas por animais e bandidos, era alcançada mais de 2 min antes), os gráficos de **Exército** (custo das tropas de combate vivas, sem contar melhorias) e **Economia** (recursos colhidos por minuto), as **Eras** e a tabela de perdas. Muralhas e portões não contam em prédios perdidos. **Jogar de novo** repete a dificuldade e as escolhas num mapa novo; **Opções** abre Nova partida. Não aparece no Tutorial nem no Debug IAs, e quem sai no meio não vê a tela.

## Mini tutoriais

Avisos curtos na partida, na primeira vez que cada situação acontece (falta de recurso, recurso acabou, população cheia, ataque, era nova, primeiro Quartel, primeiro Campo de arqueiros, primeira Doca, primeiro Transporte, prédio danificado, muralha/portão, Monge, Sacerdote, névoa, 3 tropas ou mais (postura), Explorador (Explorar sozinho), Torre de vigia pronta, primeiro Guarda (Escolta), Posto avançado (aldeão andando longe para entregar), Biblioteca (fila de pesquisas cheia na Era III), salvamento automático). Um de cada vez, somem sozinhos e ficam registrados no aparelho. Quem fez o Tutorial já tem população cheia, Era II, ataque e névoa como vistos. Nas Opções (e na pausa): interruptor "Mini tutoriais na partida" e botão "Ver os mini tutoriais de novo". Não aparecem no Tutorial nem nos modos Debug IAs e Debug vitrine.

## Controles no computador

- Arrastar com o botão esquerdo seleciona; clique duplo seleciona todas do mesmo tipo na tela.
- Clique direito: mover, coletar, construir, consertar ou atacar. Com prédio selecionado: ponto de reunião.
- Câmera: WASD ou setas, clique direito e arrastar, ou mouse na borda da tela (para os lados sempre; para cima e para baixo só em tela cheia). Roda do mouse: zoom.
- **Q** + clique: atacar movendo (o grupo luta com tudo no caminho).
- **F**: troca a formação do grupo selecionado (forma no lugar, na hora).
- **V**: troca a postura da seleção (Agressiva, Defensiva, Manter, Sem ataque).
- **T**: troca quem o Sacerdote selecionado converte (Livre, Infantaria, Arqueiros, Cavalaria, Cerco, Aldeões).
- **H**: volta para a Base. **C**: seleciona os construtores (dois toques vão até um deles e alternam).
- **Esc**: sai do modo atual, fecha painel ou desseleciona; sem nada, abre a pausa. **P**: menu de pausa. **Espaço**: para o tempo sem menu; nada responde (seleção, ordens, construção e botões); só a câmera, o zoom e o menu.
- **Delete**: cancela a obra selecionada ou derruba o prédio pronto (duas vezes).
- **Shift+1…9** (ou Ctrl): cria grupo. **1…9**: seleciona o grupo (duas vezes: vai até ele).
- Construindo: cada clique põe uma; **R** espelha o prédio (ou gira a peça de muralha/portão); clique direito ou Esc para.
- **+ / −**: velocidade do jogo (1×, 1,5×, 2×; no Debug IAs, no Debug mestre e no Debug inimigo pronto: 1×, 2×, 4×, 8×).

## Controles no celular

- Toque seleciona (toque duplo: todas do mesmo tipo). Com unidades selecionadas, toque no chão, recurso ou inimigo para dar a ordem.
- **▢ Área**: arrasta o dedo para selecionar várias. **⚔ Atacar** + toque no destino: atacar movendo.
- **Recuar** (sino, no alto; no PC, tecla B) e **Abrigar**: ver [01-mecanicas.md](01-mecanicas.md).
- **Escolta** e **Liberar** (com aldeões selecionados e algum Guarda; no PC, os mesmos botões): ver [01-mecanicas.md](01-mecanicas.md).
- **Explorar** (com o Explorador selecionado; no PC, tecla X): ele explora sozinho, longe do inimigo. **Formação** (com 2 ou mais unidades). **Bandeira** (com prédio selecionado): ponto de reunião.
- Construir: escolhe, toca no mapa e confirma; **Espelhar** vira o desenho. Muralha: toca no começo, no fim e confirma (**Girar** muda a peça solta ou o portão e, no traço, troca a quina entre o trecho reto e o da diagonal).
- **Grupo**: escolhe a vaga; os atalhos ficam no alto da tela.
- Um dedo move a câmera; pinça dá zoom.

## Salvar e versão

- A partida salva sozinha a cada **20 s**, ao sair da página e ao esconder a aba. "Continuar" na tela inicial retoma de onde parou. Começar uma partida nova apaga o save.
- A versão aparece na tela inicial e na pausa. Se o aparelho estiver com código antigo no cache, aparece a faixa "Nova versão · Atualizar".

## Dicas dos botões

Passar o mouse num botão mostra a dica do jogo (nome e uma frase; no menu de construção, a descrição da construção). No celular, segure o dedo por meio segundo: a dica aparece e o toque longo não aciona o botão. É a dica própria do jogo (`js/tooltip.js`), não a do navegador.

## App instalado e offline
O jogo é um PWA: depois da primeira visita abre sem internet (service worker `sw.js`, cache por versão). O app instalado abre em paisagem. Nas Opções e na pausa há o botão "Tela cheia" (só onde o navegador permite; no iPhone não aparece). Versão nova: faixa "Nova versão X · Atualizar" durante a partida; no menu inicial atualiza sozinho. A partida salva não é perdida.


**Código do mapa:** `P-J-482913` = tamanho (P/M/G), terreno (J/L) e semente. Lagos não leva letra de tipo; os outros levam a sua antes da semente (`P-J-A-482913` = Planície, `P-J-D-482913` = Deserto, `P-J-R-482913` = Rio, `P-J-H-482913` = Relevo, `P-J-F-482913` = Floresta densa, `P-J-V-482913` = Nilo; Mar: `S` Mar de lado (sorteado: cada borda tem mar pequeno, médio, grande ou nenhum, no meio da borda; mais lagos e rios sinuosos), `M` Mar solto (sorteado, sem espelho: 1 a 3 trechos de mar em cantos livres e bordas), `C` Canto, `B` Lateral, `E` Estreito, `N` Península). Só o número vale com o tamanho, o terreno e o tipo escolhidos no menu.

**Lagos mínimos (v0.77.0):** na Planície todo lago tem pelo menos 15 casas de água; no Rio os lagos pequenos têm de 5 a 20 casas; no Deserto cada mancha de grama tem pelo menos 25 casas, com árvores de deserto na areia e árvores comuns na grama, e a areia tem tons diferentes.

**Relevo (v0.78.0, tipo H; 2 níveis na v0.82.0):** platôs de 1 nível (e, dentro dos maiores, um 2º nível com paredão e rampas próprias, só nos mapas médio e grande e raro no pequeno), grandes e pequenos, com **paredão** em volta (uma casa de rocha, bloqueada: ninguém passa nem constrói) e **rampas** de 3 casas que cortam o paredão (andáveis; só muralha e portão, como a ponte, e a muralha pode fechar a rampa). Entre os platôs ficam ravinas. Os recursos e as árvores podem estar no topo. Todo topo tem rampa; topo isolado e poço cercado viram rocha maciça. No Justo o relevo é espelhado (a rampa também). **Bônus de altura (v0.84.0):** cada nível de diferença entre atacante e alvo muda o dano em 20% (de cima +20% por nível, de baixo −20%, no máximo ±2 níveis; `HEIGHT.dmg` em `config.js`, `heightMul` em `combat.js`); vale para todo ataque de unidade (corpo a corpo e à distância, alvo unidade ou prédio, pela casa do meio); alcance e visão não mudam; torre e Base não usam. A altura é desenhada (`REL_H` 34 px por nível, `relief.js` e `render/relief.js`); `G.rel` por casa: 0 baixo, 1 topo, 2 paredão, 3 topo do nível 2, 8 paredão do nível 2, 4–7 rampa 0→1 e 9–12 rampa 1→2 (lado alto +x, −x, +y, −y), salvo no save.

**Rio e pontes:** a ponte (casa tipo 4) é andável por todos e já vem no mapa, em pares espelhados (2 no pequeno, 3 no médio, 5 no grande). Nela só se constrói muralha e portão: a muralha pode fechar a ponte, e o inimigo tem de derrubá-la para passar. O rio tem direção sorteada (até ±40°) e, no Livre, pode ficar mais perto de uma Base. No mapa grande há também 2 rios extras entre cada Base e o meio (no Justo, em par espelhado; no Livre, sorteia: os dois lados, só o Azul, só o Vermelho ou um canto que não afeta as Bases), cada um com 2 a 3 pontes.

**Mar:** no menu é uma opção só, e a forma sai da semente. O sorteio usa as sete formas em todos os tamanhos e nos dois terrenos. Limite: Mar solto e Mar de lado não são espelhados, mesmo no Justo. O código com a letra continua abrindo a forma exata.

**Formas de mar:** água que nasce na borda do mapa (nunca cercada de terra: isso é lago). Só o que a Base alcança a pé fica terra; o resto vira mar. Os mapas de Mar levam alguns lagos pequenos em terra (1 a 3% do mapa) e a Península leva ilhas pequenas e vazias no mar (decoração, até haver barco de transporte); a praia larga é só do mar. Praia de areia de até 3 casas. A pesca já funciona no Mar: Doca na praia e Barco de pesca nos cardumes ([02-construcoes.md](02-construcoes.md#doca-e-pesca)); há Galés (combate naval) e a IA também usa o mar; falta o barco de transporte. Água medida (média de 6 sementes, mapa 48 / 96 / 192): Mar de lado 17% / 14% / 18%, Mar solto 15% / 18% / 22%, Canto 21% / 25% / 23%, Lateral 22% / 25% / 24%, Estreito 13% / 16% / 15%, Península 38% / 36% / 36%. **Litoral (T, v0.91.0):** feito para navios. Dois mares iguais, cada um costeando uma borda desde perto de uma Base até perto da outra; a água começa a 11–14 casas do centro das duas Bases nos três tamanhos (nas outras formas, no 96 e no 192, isso não acontecia). Água 35% / 35% / 34%.

**Ilhas (letra I):** as duas Bases ficam em ilhas separadas e iguais, com comida, madeira, ouro e pedra para chegar à Era III sem sair dela. Entre elas há ilhas sem dono com ouro e pedra (2 no 48, 3 no 96, 5 no 192). Ninguém atravessa a pé: precisa de Doca e Transporte. O menu marca o tipo junto dos mapas de Mar. No terreno Livre, a costa e as matas de cada ilha saem diferentes, mas o tamanho fica parecido (diferença medida de até 10%) e o ouro, a pedra e as frutas são os mesmos dos dois lados.
