# 05 · Pesquisas e melhorias

Toda pesquisa vale **só para o time que pesquisou**, paga o custo ao entrar e devolve tudo se cancelada. Cada prédio pesquisa uma por vez, mas tem **fila de até 3** (1 em andamento + 2 esperando): com o prédio ocupado, tocar em outra pesquisa a põe na fila e já paga; a seguinte começa sozinha, sem cobrar de novo. Cancelar uma (toque no ícone da fila) cancela também as que dependem dela (nível maior da mesma pesquisa, ou uma que "precisa de" ela) e devolve tudo. Só entra na fila o que a era atual já libera, e uma pesquisa já em andamento ou na fila de outro prédio continua bloqueada. **Muralhas de pedra** não entra na fila (o custo depende das peças de madeira que existem na hora): só com a Base livre. Derrubar o prédio devolve a fila.

## Ferraria (3 níveis cada)

O nível 1 abre na Era II, o 2 na Era III e o 3 na Era IV.

| Pesquisa (tipo) | Efeito por nível | Nível 1 | Nível 2 | Nível 3 |
|---|---|---|---|---|
| Forja (`melee`) | +2 de dano para quem luta de perto (Lanceiro, Cavaleiro, Lanceiro a cavalo, Campeão, Cavaleiro real, Explorador) | 100 comida + 50 ouro · 25 s | 200 comida + 150 ouro · 40 s | 300 comida + 250 ouro · 55 s |
| Flechas de ferro (`ranged`) | +1 de dano para quem atira (Arqueiro, Arqueiro a cavalo, Arcabuzeiro) e para as flechas da Base, Torre e Balista | 100 comida + 50 ouro · 25 s | 150 comida + 125 ouro · 40 s | 250 comida + 225 ouro · 55 s |
| Cota de malha (`armor`) | −1 de dano recebido por toda unidade que não é aldeão (o dano nunca fica abaixo de 1) | 100 comida + 75 ouro · 30 s | 200 comida + 175 ouro · 45 s | 300 comida + 275 ouro · 60 s |

No nível 3: Forja +6, Flechas +3, Cota −3.

## Oficina de cantaria

| Pesquisa | Era | Custo | Tempo (s) | Efeito |
|---|---|---|---|---|
| Alvenaria reforçada I (`masonry`) | III | 150 madeira + 100 pedra | 35 | +15% de vida máxima |
| Alvenaria reforçada II | IV | 250 madeira + 200 pedra | 50 | +30% de vida máxima |
| Alvenaria reforçada III | V | 350 madeira + 300 pedra + 150 ouro | 65 | +50% de vida máxima |
| Argamassa rápida (`mortar`, da cidade) | IV | 200 madeira + 150 pedra | 40 | Obra e conserto 50% mais rápidos |

- Vale para Muralha, Portões de pedra, Torre e Balista do time que pesquisou (nunca para a Base). Retroativa como as Muralhas de pedra: peça pronta ganha a diferença de vida (a perdida continua perdida), obra mantém a proporção, peça nova já nasce reforçada. Muralha 700 → 805 / 910 / 1050; Portão 1000 → 1150 / 1300 / 1500; Torre 450 → 518 / 585 / 675; Balista 1100 → 1265 / 1430 / 1650.
- Argamassa: a muralha leva ~5 s em vez de 8; vale também para o conserto.

## Pesquisas da cidade

Feitas em prédios diferentes; só a Base para de treinar enquanto pesquisa (os outros prédios treinam e pesquisam ao mesmo tempo). "Precisa de" = a pesquisa anterior tem que estar pronta.

| Pesquisa (tipo) | Onde | Era | Custo | Tempo (s) | Precisa de | Efeito |
|---|---|---|---|---|---|---|
| Revolução (`revolt`) | Base | II | 150 comida + 50 ouro | 30 | — | Aldeão perto de construção sua: dano +1 e leva 30% menos. Libera o botão Defender (ver [01-mecanicas.md](01-mecanicas.md)) |
| Carrinho de mão (`wheelbarrow`) | Base | II | 150 comida + 50 madeira | 30 | — | Aldeão carrega 15 em vez de 10 e anda 10% mais rápido. Egito: Canga com cestos |
| Machado duplo (`axe`) | Depósito | II | 100 comida + 50 madeira | 25 | — | Madeira 15% mais rápida |
| Mineração (`mining`) | Depósito | II | 100 comida + 75 madeira | 25 | — | Ouro e pedra 15% mais rápidos |
| Arado (`plow`) | Depósito | II | 125 madeira | 25 | — | Plantio da Fazenda rende 400 em vez de 300 (nos próximos plantios) |
| Mó de pedra (`millstone`) | Moinho | III | 150 madeira + 75 ouro | 30 | — | Fazendas coladas no Moinho +30% de velocidade (em vez de +15%) |
| Seteiras (`arrowslits`) | Base | III | 100 madeira + 100 pedra | 30 | — | Base, Torre e Balista atiram 1 casa mais longe |
| Muralhas de pedra (`stonewalls`) | Base | III | 150 madeira + 100 pedra **+ a diferença de cada peça de madeira que existir** | 40 | — | Toda paliçada e portão de madeira vira pedra de uma vez, sem aldeões |
| Serra de arco (`bowsaw`) | Depósito | III | 150 comida + 100 madeira | 35 | Machado duplo | Madeira mais 15% rápida |
| Poço escorado (`shaft`) | Depósito | III | 200 comida + 100 madeira | 35 | Mineração | Ouro e pedra mais 15% rápidos |
| Treino de recrutas (`drill`) | Quartel | III | 150 comida + 100 ouro | 35 | — | Quartel treina 25% mais rápido |
| Piqueiro (`longspear`) | Quartel | III | 150 comida + 75 ouro | 30 | — | Lanceiros: vida 70 → 85 (retroativo) |
| Alabardeiro (`halberd`) | Quartel | IV | 300 comida + 150 ouro | 50 | Piqueiro | Lanceiros: vida 100, ataque 7 (retroativo) |
| Espadachim pesado (`heavysword`) | Quartel | IV | 250 comida + 150 ouro | 50 | — | Espadachins: vida 80 → 100, ataque 8 → 10 (retroativo) |
| Ferraduras (`horseshoe`) | Estábulo | III | 150 comida + 100 ouro | 35 | — | Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo 15% mais rápidos. Egito (Rodas de seis raios): as bigas 25% |
| Ervas medicinais (`herbs`) | Capela | III | 100 comida + 100 ouro | 30 | — | Monge e Capela curam 50% mais |
| Carroça (`cart`) | Base | IV | 300 comida + 150 madeira | 45 | Carrinho de mão | Carga +5 (20) e aldeão mais 10% rápido. Egito: Burro com alforjes |
| Arqueiro veterano (`veteran`) | Campo de arqueiros | III | 150 comida + 100 madeira | 35 | — | Arqueiros: vida 35 → 45 (retroativo) |
| Franco-arqueiro (`longbow`; no Egito, Arco longo medjai) | Campo de arqueiros | IV | 200 madeira + 150 ouro | 45 | Arqueiro veterano | Arqueiros: alcance 5 → 6 (retroativo) |
| Besteiro pesado (`heavycrossbow`) | Campo de arqueiros | IV | 250 comida + 150 madeira + 100 ouro | 50 | — | Besteiros: vida 45 → 60, ataque 11 → 14 (retroativo) |
| Rotação de culturas (`rotation`) | Depósito | IV | 250 madeira + 100 ouro | 40 | Arado | Fazenda +100 por plantio (Arado + Rotação: 300 → 500). Egito (Cheia do Nilo): +150 (300 → 550; 625 com Silo selado) |
| Serra de vaivém (`pitsaw`) | Serraria | III | 150 madeira + 75 ouro | 35 | — | Árvores sob a Serraria: +25% da madeira que resta e corte ×1,15 |
| Serra hidráulica (`hydrosaw`) | Serraria | IV | 250 madeira + 150 ouro | 45 | Serra de vaivém | Mais +25% do que resta e corte ×1,30 (no total) |
| Galerias (`galleries`) | Mina | III | 200 madeira + 100 ouro | 35 | — | Jazidas com Mina: +25% do que resta e coleta ×1,40 (em vez de ×1,25) |
| Veio rico (`richvein`) | Mina | IV | 300 madeira + 200 ouro | 45 | Galerias | Mais +25% do que resta e coleta ×1,55 (no total) |
| Moinho de vento (`windmill`) | Moinho | IV | 250 madeira + 150 ouro | 40 | Mó de pedra | Fazendas coladas no Moinho +40% de velocidade |
| Fervor (`fervor`) | Catedral | IV | 200 comida + 200 ouro | 40 | — | Seus Sacerdotes convertem em 25% menos tempo |
| Devoção (`devotion`) | Catedral | IV | 250 comida + 150 ouro | 45 | — | Converter uma unidade sua leva 50% mais tempo |
| Devoção II (`devotion2`) | Catedral | V | 400 comida + 300 ouro | 60 | Devoção | Converter uma unidade sua leva o dobro do tempo |
| Adestramento (`taming`) | Cercado | III | 200 comida + 75 ouro | 30 | — | Domesticar leva 40% menos tempo (60 → 36 s, fora as corridas) |
| Elefante encouraçado (`elearmor`) | Cercado | IV | 250 comida + 250 ouro | 45 | — | Elefante de guerra: 340 → 425 de vida (retroativo) |
| Elefante real (`tusks`) | Cercado | V | 350 comida + 300 ouro | 50 | Elefante encouraçado | Elefante de guerra: 14 → 18 de ataque (retroativo) |
| Couraça de elite (`elitearmor`) | Cidadela | IV | 200 comida + 250 ouro | 40 | — | Campeão e Cavaleiro real com +25% de vida (retroativo) |
| Lâminas de elite (`eliteblades`) | Cidadela | V | 300 comida + 350 ouro | 50 | Couraça de elite | Campeão e Cavaleiro real com +20% de dano e de carga |
| Copistas (`copyist`) | Biblioteca | III | 150 madeira + 100 ouro | 35 | — | Pesquisas de todos os seus prédios e avanço de era 15% mais rápidos |
| Redes de linho (`nets`) | Doca | II | 100 madeira + 50 comida | 30 | — | Barcos de pesca recolhem cada peixe em 0,4 s em vez de 0,5 s |
| Casco largo (`hull`) | Doca | III | 150 madeira + 100 ouro | 35 | — | Barcos de pesca carregam 30 em vez de 20 (retroativo) |
| Velas de pano (`sails`) | Doca | IV | 200 madeira + 100 ouro | 40 | Redes de linho | Barcos de pesca 20% mais rápidos (retroativo) |
| Galé de guerra (`wargalley`) | Doca | III | 200 comida + 150 madeira | 45 | — | Galés: vida 110 → 170, dano 8 → 11, alcance 5 → 6 (retroativo) |
| Galeaça (`galleass`) | Doca | IV | 350 comida + 250 madeira + 100 ouro | 60 | Galé de guerra | Galés: vida 240, dano 15, alcance 7 (retroativo) |
| Navio de fogo pesado (`heavyfire`) | Doca | IV | 250 comida + 150 madeira + 100 ouro | 50 | — | Navios de fogo: vida 170 → 240, dano 11 → 15 (retroativo) |
| Navio-canhão (`cannonship`) | Doca | V | 400 comida + 300 madeira + 300 ouro | 70 | — | Catapultas navais: vida 150 → 220, +150 em prédio (era +90), alcance 7 → 8 (retroativo) |
| Transporte grande (`transport2`) | Doca | IV | 250 comida + 250 madeira | 50 | — | Transportes: 10 → 20 lugares, vida 220 (retroativo) |
| Nau de transporte (`transport3`) | Doca | V | 400 comida + 400 madeira + 150 ouro | 60 | Transporte grande | Transportes: 30 lugares, vida 320 (retroativo) |
| Viveiro (`nursery`) | Doca | IV | 200 madeira + 150 ouro | 45 | — | Cardume que acaba volta em 40 a 120 s em vez de 60 a 180 s |
| Pesca de arrasto (`trawl`) | Doca | V | 300 madeira + 200 ouro | 50 | Casco largo | Cardumes novos (os que rebrotam) nascem com 450 de comida em vez de 350 |
| Copistas II (`copyist2`) | Biblioteca | IV | 250 madeira + 150 ouro | 50 | Copistas | Pesquisas e avanço de era 30% mais rápidos (no total) |
| Letras de câmbio (`exchange`) | Biblioteca | III | 100 madeira + 100 ouro | 30 | — | Mercado: vender 100 rende até 80 (em vez de 70) e comprar 100 custa até 90 (em vez de 100) |
| Estacada (`stockade`) | Posto avançado | III | 120 madeira + 60 pedra | 30 | — | Posto avançado +40% de vida e flechas fracas (alcance 6) |
| Atalaia alta (`lookout`) | Torre de vigia | III | 100 madeira + 50 pedra | 30 | — | Torres de vigia enxergam 16 casas (em vez de 14) |
| Sino de alarme (`bell`) | Torre de vigia | IV | 150 madeira + 100 ouro | 35 | Atalaia alta | Aviso também de um inimigo sozinho, inclusive Explorador |
| Luneta (`spyglass`) | Torre de vigia | V | 200 madeira + 150 ouro | 40 | Sino de alarme | Torres de vigia enxergam 18 casas |
| Cavaleiro pesado (`barding`) | Estábulo | IV | 250 comida + 150 ouro | 45 | — | Cavaleiros: vida 90 → 125, ataque 7 → 8 (retroativo) |
| Contrapeso (`counterweight`) | Oficina de cerco | V | 200 madeira + 200 ouro | 50 | — | Catapulta 7 → 8 de alcance |

### Como os bônus se somam

- Copistas: o tempo de qualquer pesquisa (Ferraria, Quartel, cidade etc.) e do avanço de era passa a correr 1,18× mais rápido (Copistas) ou 1,43× (Copistas II), o que dá 15% e 30% a menos de tempo. Vale também para a pesquisa que já está em andamento (é por tick, não só no início) e não muda o custo. Letras de câmbio: o novo teto vale a partir da recuperação natural do preço (1 ponto a cada 6 s), então um preço já gasto sobe até 80 em vez de saltar na hora.
- Ritmo de coleta: as pesquisas multiplicam (Machado + Serra = ×1,15 × 1,15 ≈ ×1,32). Na jazida com a sua Mina, multiplica mais ×1,25 (×1,40 com Galerias, ×1,55 com Veio rico); nas árvores sob a sua Serraria, ×1,15 (Serra de vaivém) ou ×1,30 (Serra hidráulica). O "+25% do que resta" vale uma vez por nível e por jazida/árvore (flags `mineTier`/`sawTier`), também no que já existe, e não repete ao derrubar e refazer a Mina/Serraria.
- Velocidade do aldeão: Carrinho ×1,1 e Carroça ×1,1 (≈ ×1,21).
- Arado e Rotação valem a partir do próximo plantio de cada Fazenda.

## Só o Egito (para nenhuma construção dele ter menos de 3 pesquisas)

| Pesquisa | Onde, era | Custo | Efeito |
| --- | --- | --- | --- |
| Couro molhado | Oficina de cerco, IV | 200 madeira, 100 ouro | Sapadores e Torre de assalto levam 30% menos dano de tiro |
| Trenó em areia molhada | Pedreiros, III | 150 madeira, 75 pedra | Conserto gasta 30% menos madeira |
| Amuleto wedjat | Santuário, III | 100 comida, 100 ouro | Sacerdote sem +15 de vida |
| Couro de crocodilo | Santuário, IV | 200 comida, 150 ouro | Escudeiro leva 1 de dano a menos |
| Talude de tijolo | Fortaleza, IV | 200 madeira, 300 pedra | Fortaleza +20% de vida |
| Poço do deserto | Posto, III | 100 madeira, 75 pedra | Posto cura quem está a até 4 casas |
| Muro de abrigo | Posto, III | 100 madeira, 100 pedra | Posto abriga 15 em vez de 10 |
| Cestos de carga | Mina, III | 150 madeira, 50 ouro | Aldeão carrega +3 de ouro e pedra |
| Trenó de toras | Serraria, III | 100 comida, 150 madeira | Aldeão carrega +3 de madeira |
| Silo selado | Celeiro, III | 200 madeira, 75 ouro | Cada plantio dá +75 de comida |

Números provisórios: a IA usa (ver 07-ia-e-dificuldades.md).

## Muralhas de pedra em detalhe

- Custo = 150 madeira + 100 pedra fixos, mais, para cada paliçada, portão ou portão largo de madeira que existir na hora, a diferença até a versão de pedra (paliçada → muralha: +8 de pedra; portão de madeira → de pedra: +50 de pedra; a madeira não é cobrada de novo porque a peça já a pagou).
- Enquanto a pesquisa corre, o desenho mostra a pedra subindo nas peças. No fim, cada peça pronta ganha a diferença de vida (paliçada 150 → 700; portão 500 → 1000); a vida perdida continua perdida. Fundações ainda em obra mantêm a proporção.
- Depois dela, Paliçada, Portão de madeira e Portão largo de madeira saem do menu.

## Melhorias próprias da Torre e da Balista (v0.88.0)

Feitas **na própria Torre ou Balista pronta** e valem para todas do tipo (inclusive as já construídas), só para o time que pesquisou. Os botões aparecem sempre no painel da torre; ficam travados ("requisito") até a pesquisa existente estar **feita** (fila não conta para Flechas/Alvenaria; para a cadeia da própria torre conta estar na fila do mesmo prédio). Cada uma exige a anterior.

| Pesquisa (tipo) | Onde | Era | Custo | Tempo (s) | Precisa de | Efeito |
|---|---|---|---|---|---|---|
| Guarnição treinada (`tw1`) | Torre | III | 200 madeira + 150 pedra | 40 | Seteiras | Recarga da Torre 1,6 → 1,35 s |
| Ponta perfurante (`tw2`) | Torre | IV | 350 madeira + 250 pedra + 150 ouro | 55 | `tw1` + Flechas de ferro 1 | Torre ignora 1 de armadura |
| Salva cerrada (`tw3`) | Torre | V | 600 madeira + 400 pedra + 350 ouro | 75 | `tw2` + Alvenaria reforçada 2 | Recarga 1,35 → 1,15 s |
| Torção reforçada (`bl1`) | Balista | IV | 250 madeira + 200 pedra + 120 ouro | 50 | Seteiras | Recarga da Balista 4,0 → 3,5 s |
| Virote de ponta larga (`bl2`) | Balista | IV | 400 madeira + 300 pedra + 220 ouro | 65 | `bl1` + Flechas de ferro 1 | +4 de dano (22 → 26) |
| Armação de ferro (`bl3`) | Balista | V | 650 madeira + 450 pedra + 400 ouro | 85 | `bl2` + Alvenaria reforçada 2 | Recarga 3,0 s e ignora 2 de armadura |

- Soma-se a Flechas de ferro (+1 por nível) e a Seteiras (+1 alcance). Armadura ignorada só conta contra tropa (Cota de malha).
- A IA só pesquisa no Difícil e no Debug IAs, com 2 ou mais torres do tipo prontas. Como ela faz no máximo 1 Balista, na prática só melhora a Torre.
- Medido com tudo no máximo (Flechas 3 contra Cota de malha 3): Torre 3,1 → 5,2 de dano por segundo; Balista 5,5 → 9,2 (cerco: 15,5 → 22,4).

## Taverna

| Pesquisa | Era | Custo | Tempo | Efeito |
|---|---|---|---|---|
| Veteranos I | III | 150 comida + 200 ouro | 30 s | mercenários com +15% de vida e dano |
| Contrato rápido | IV | 250 ouro | 30 s | espera da Taverna em 2/3 |
| Veteranos II | V | 300 comida + 400 ouro | 45 s | +30% no total (exige Veteranos I) |

## Só o medieval (três por construção, números provisórios)

| Pesquisa | Onde, era | Custo | Efeito |
| --- | --- | --- | --- |
| Sarilhos | Oficina de cerco, IV | 200 madeira, 150 ouro | Catapulta e Bombarda recarregam 20% mais rápido |
| Rodas ferradas | Oficina de cerco, III | 150 madeira, 75 ouro | Aríete, Catapulta e Bombarda 20% mais rápidos |
| Vigília | Capela, III | 100 comida, 100 ouro | Monge cura a 4 casas (era 2,5) |
| Juramento | Capela, IV | 200 comida, 150 ouro | Templário recupera 2 de vida/s após 5 s sem apanhar |
| Estrepes | Posto, III | 100 madeira, 75 pedra | Inimigo a até 4 casas anda 30% mais devagar |
| Hospedaria | Posto, III | 100 comida, 100 madeira | Posto treina 30% mais rápido |
| Guincho | Mina, III | 150 madeira, 50 ouro | A Mina recebe entregas |
| Carpintaria | Serraria, III | 100 comida, 150 madeira | Casa e Fazenda gastam 20% menos madeira |
| Padaria | Moinho, III | 200 madeira, 75 ouro | Base treina Aldeão 20% mais rápido |
| Adarves | Cidadela, IV | 200 madeira, 300 pedra | Cidadela atira 2 flechas a mais |
| Criação de guerra | Estábulo, III | 200 comida, 100 ouro | Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo +20 de vida |

A IA Normal e Difícil pesquisa (ver 07-ia-e-dificuldades.md); inclusive as do Posto avançado, quando ela tem um.
