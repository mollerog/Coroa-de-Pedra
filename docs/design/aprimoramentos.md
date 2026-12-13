# Aprimoramentos por construção — proposta para avaliação

Status: **Pacotes A (v0.20.0), B (v0.21.0) e C (v0.22.0) no jogo**, com a IA usando tudo. Diferenças do C em relação à proposta: a Mina profunda é 2×2 em qualquer lugar livre, os aldeões levam o ouro até a Base/Depósito (como na fazenda), e as pesquisas de Mineração/Poço escorado também valem nela. O Mercado agora tem limite de 1 por jogador, como a proposta já dizia.

## Números de referência

Calibrados contra os valores atuais do jogo:

- **Aldeão:** carrega 10. Coleta 1 de ouro a cada 0,9 s, ou 1 de madeira a cada 0,7 s.
- **Fazenda:** 300 de comida por plantio.
- **Ouro no mapa:** cerca de 21 jazidas de 400, ou seja ~8.400 no total. Cada lado tem 5 jazidas perto da Base (2.000 de ouro).
- **Custos de era:** II = 200 comida. III = 400 comida + 150 ouro. IV = 600 comida, 200 madeira, 300 ouro. V = 800 comida, 300 madeira, 500 ouro.
- **Ferreiro já existente:** Forja, Flechas e Armadura, 3 níveis cada. Não entram de novo aqui.

> **Não tenho certeza dos números.** São um ponto de partida. Antes de fechar, rodo simulações IA × IA (como fiz no balanço de tropas) para ver se alguma coisa quebra o ritmo das eras.

## 1. Ouro: as duas minas e o Mercado

| | Mina na jazida | Mina profunda | Mercado |
|---|---|---|---|
| **Onde** | **Em cima** de uma jazida de ouro (1×1, ocupa a jazida) | Em qualquer lugar livre (2×2) | Em qualquer lugar (3×3) |
| **Era** | II | IV | II |
| **Custo** | 75 madeira | 250 madeira + 150 ouro | 175 madeira |
| **Efeito** | Jazida dura **+50%** (400 → 600) e a coleta fica **+25%** mais rápida | Ouro **infinito**, mas coleta **pela metade** (1 a cada 1,8 s) | Vende 100 comida ou 100 madeira por ouro, e também compra comida ou madeira com ouro |
| **Aldeões** | Até 3, como hoje | Até 3, como numa fazenda | Nenhum |
| **Limite** | Uma por jazida | **2 por jogador** | 1 por jogador |
| **Acaba?** | Sim, quando a jazida acaba (a mina vira ruína) | Nunca | — |

**Mercado:** taxa inicial 100 → 70 ouro. Piora 4 a cada venda e se recupera com o tempo. Comprar custa mais do que vender rende.

**Por que esses limites** (aqui eu discordo um pouco de "nunca acaba sem restrição"):

- Ouro infinito sem teto mata a pressão do fim de jogo. Quem fecha a Base com muralha e põe 10 aldeões em mina profunda nunca precisa sair de casa.
- Por isso a mina profunda fica na Era IV, com limite de 2 e coleta pela metade. Ela é um "seguro", não a fonte principal.
- O Mercado tem a taxa que piora pelo mesmo motivo. Sem isso, ele vira uma máquina de converter comida infinita (fazendas) em ouro infinito. Esse é o furo clássico do gênero.
- **A IA tem que usar as duas minas e o Mercado.** Se só o jogador usar, o Difícil fica fácil. Isso entra no mesmo pacote, não depois.

## 2. Aprimoramentos por construção

Legenda de prioridade: ★★★ = mais impacto no jogo, ★ = luxo.

| Prédio | Aprimoramento | Era | Custo | Tempo | Efeito | Prior. |
|---|---|---|---|---|---|---|
| **Base** | Avançar de era | — | — | — | (já existe) | — |
| Base | Muralhas de pedra | III | 150 madeira, 100 ouro + diferença por peça | 40 s | (já existe, v0.17.4) | — |
| Base | Carrinho de mão | II | 150 comida, 50 madeira | 30 s | Aldeão carrega +5 (10 → 15) e anda +10% | ★★★ |
| Base | Carroça | IV | 300 comida, 150 madeira | 45 s | Mais +5 de carga e +10% de velocidade | ★★ |
| Base | Seteiras | III | 100 madeira, 100 ouro | 30 s | Torres e Base com +1 de alcance | ★★ |
| **Depósito** | Machado duplo | II | 100 comida, 50 madeira | 25 s | Madeira +15% mais rápida | ★★★ |
| Depósito | Serra de arco | III | 150 comida, 100 madeira | 35 s | Madeira mais +15% | ★★ |
| Depósito | Mineração | II | 100 comida, 75 madeira | 25 s | Ouro +15% mais rápido | ★★★ |
| Depósito | Poço escorado | III | 200 comida, 100 madeira | 35 s | Ouro mais +15% | ★★ |
| Depósito | Arado | II | 125 madeira | 25 s | Fazenda rende +100 (300 → 400) | ★★★ |
| Depósito | Rotação de culturas | IV | 250 madeira, 100 ouro | 40 s | Fazenda rende mais +100 | ★ |
| **Quartel** | Treino de recrutas | III | 150 comida, 100 ouro | 35 s | Quartel treina 25% mais rápido | ★★ |
| Quartel | Arco longo | IV | 200 madeira, 150 ouro | 45 s | Arqueiro +1 de alcance | ★★ |
| Quartel | Lança longa | III | 150 comida, 75 ouro | 30 s | Lanceiro +15 de vida | ★ |
| **Estábulo** | Ferraduras | III | 150 comida, 100 ouro | 35 s | Cavaleiro +15% de velocidade | ★★ |
| Estábulo | Barda | IV | 250 comida, 150 ouro | 45 s | Cavaleiro +20 de vida | ★ |
| **Capela** | Ervas medicinais | III | 100 comida, 100 ouro | 30 s | Cura +50% (curandeiro e aura) | ★★ |
| **Oficina** | Contrapeso | V | 200 madeira, 200 ouro | 50 s | Catapulta +1 de alcance | ★ |

**Regra para todos:** o prédio para de treinar enquanto pesquisa, igual à Base hoje. É um custo real e evita pesquisar "de graça".

## 3. Onde eu discordo das ideias originais

1. **"Mais espaço na fila" do quartel:** cortei. A fila de 5 nunca é o gargalo; o gargalo é recurso e tempo de treino. "Treina mais rápido" faz o que você queria de verdade.
2. **"Mais força" no quartel:** o Ferreiro já dá ataque. Pôr ataque também no quartel deixa a Forja sem sentido. Troquei por vida e alcance, que são outros eixos.
3. **Economia vale mais que exército.** No gênero, os aprimoramentos que mais mudam o jogo são os de coleta (Carrinho de mão, Machado, Mineração, Arado). Hoje o jogo não tem nenhum. Por isso estão com ★★★.
4. **Volume:** são 16 itens novos, mais as minas e o Mercado. Fazer tudo de uma vez é muita coisa para balancear e para a IA aprender. Proposta em três pacotes:
   - **Pacote A, economia:** Mina na jazida, Mercado e os 5 ★★★ (Carrinho, Machado, Mineração, Arado) + IA.
   - **Pacote B, militar e defesa:** os ★★ + IA.
   - **Pacote C:** Mina profunda e os ★ restantes.

## 4. Ícones e visual

Cada aprimoramento ganha um ícone procedural no mesmo estilo dos atuais. Os prédios podem mostrar o aprimoramento, por exemplo um carrinho ao lado da Base ou uma serra no Depósito. Isso entra junto com a etapa 4 do plano de arte, não antes.
