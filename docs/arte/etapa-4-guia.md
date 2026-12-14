# Etapa 4.1 — Guia das cinco eras (amostra: Casa e Depósito)

## Ideia

Cada prédio muda de **material** e de **acabamento** quando a sua civilização avança de era. O terreno, o tamanho, a vida, o custo e as regras continuam iguais. Só o desenho muda.

A era usada é a atual do dono (`G.age[time]`). Quando você avança de era, todas as suas casas e depósitos são redesenhados de uma vez. Não há reforma individual.

## Os materiais de cada era

| Era | Nome no jogo | Paredes | Telhado | Detalhes |
|---|---|---|---|---|
| I | Acampamento | troncos crus, esteios | palha funda, quase até o chão | lenha, caixotes soltos, pano do time na porta, bandeirinha |
| II | Vila | tábuas sobre **soco de pedra** baixo | **tabuinhas de madeira** (casa e depósito) | janelas pequenas, banco, portão largo, bandeirinha |
| III | Cidade | **enxaimel**: reboco claro com vigas escuras, soco de pedra mais alto | **telha cerâmica** vermelha | chaminé de pedra escura, janela no oitão, barris |
| IV | Fortaleza | **térreo de pedra** e andar de enxaimel saliente (casa) ou pedra toda (depósito) | **ardósia** | **estandarte do time** pendurado na parede, guincho no depósito |
| V | Castelo | **pedra lavrada**, dois andares, cornija entre eles | ardósia | **dourado**: friso sob o beiral, moldura da porta, remates no telhado, barra do estandarte |

As regras para todos os prédios que vierem depois (grupos 4A, 4B e 4C):

1. **Silhueta por função, material por era.** O formato diz o que o prédio é: a casa é estreita, com o oitão e a porta para a frente; o depósito é largo e baixo, de lado, com portão duplo. O material diz a era. Por isso nenhum prédio pode ficar com a mesma forma de outro.
2. **A cor do time aparece sempre**:
   - Eras I a III: na moldura da porta e na bandeirinha.
   - Eras IV e V: no estandarte.
3. **O dourado é só da Era V**, e pouco: remate, friso e moldura. Assim o dourado continua querendo dizer "castelo".
4. **Altura cresce com a era** (casa: 22 → 27 → 30 → 36 → 42 px no zoom 1). O lote não muda.
5. **Nada animado novo dentro do cache**: sem fumaça nas casas. Só a bandeirinha, que já existia.
6. **Mesma luz em tudo**: as faces vêm de `faces()`, e o telhado de duas águas usa as mesmas texturas de palha, telha e ardósia dos outros telhados.

## O que mudou no código

| Onde | O quê |
|---|---|
| `render/draw.js` | `gable()`: telhado de duas águas, com cumeeira em x (oitão à direita) ou em y (oitão à esquerda), textura na água da frente e beiral marcado. |
| `render/palette.js` | Novos materiais: `LOG` (tronco), `TIMBER` (viga), `SOCLE` (pedra de embasamento), `GILT` (dourado). |
| `render/buildings.js` | Ajudantes `eraOf`, `panelL`/`panelR` (retângulo numa face), `halfTimber` (enxaimel), `windowL`/`windowR`, `banner`, `finial`. Casa e Depósito redesenhados nas 5 eras. A era entra na assinatura do cache dos dois. |

## Antes e depois

- `etapa-4/antes.jpg`: Casa e Depósito como eram, iguais nas 5 eras.
- `etapa-4/eras-perto.jpg`: as 5 eras no zoom 1,6.
- `etapa-4/eras-longe.jpg`: as 5 eras no zoom 1,0.
- `etapa-4/eras-celular.jpg`: celular de 390 px.

## Ajustes depois da primeira revisão (v0.25.0)

- **Casa I × II:** a Era II trocou a palha por tabuinhas de madeira, e a Era I ganhou juntas e pontas de tronco visíveis. Agora a cor do telhado já separa as duas.
- **Depósito IV × V:** a Era V virou armazém de dois andares, com fileira de janelas em cima, cornija entre os andares e friso dourado.

## Também nesta versão (fora da Etapa 4)

- **Carga das pesquisas da base:**
  - Com Carrinho de mão, o aldeão que está carregando empurra um carrinho de uma roda.
  - Com Carroça, ele puxa uma carroça de duas rodas, com a faixa do time.
  - O monte (toras, pepitas ou sacos com frutas) cresce com a carga. Vale para a IA também.
- **Portão largo (1×3), de madeira (Era II) e de pedra (Era III):**
  - Vai no meio de 3 peças de muralha em linha e vira 3 peças de portão que abrem juntas.
  - Tem pilares só nas pontas (na pedra, torrinhas) e bandeira no meio.
  - Custa 3 portões. Cada peça tem a vida de um portão normal.

## Pontos fracos que continuam

- A parede de troncos da Casa Era I ainda aparece pouco debaixo da palha.
- Ao avançar de era, todas as casas mudam no mesmo instante.
