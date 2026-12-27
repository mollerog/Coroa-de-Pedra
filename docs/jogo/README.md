# Coroa de Pedra · Documentação do jogo

Referência completa do jogo, tirada do código. Começou na v0.44.0 e é atualizada a cada mudança (a versão atual está em `js/version.js`). Todos os números vêm de `js/config.js` e das regras em `js/*.js`; nada aqui foi estimado. Quando o código mudar, estes arquivos precisam ser atualizados junto (ver "Como manter").

## O jogo em uma frase

RTS medieval isométrico para navegador (PC e celular): você (Azul) e o inimigo (Vermelho) começam iguais, coletam comida, madeira, ouro e pedra, sobem cinco eras e vencem quem derrubar a Base do outro.

## Índice

| Arquivo | Assunto |
|---|---|
| [01-mecanicas.md](01-mecanicas.md) | Recursos (incluindo pesca), coleta, população, obras, conserto, derrubar, combate (posturas e bônus de altura), cura, névoa, formações, tamanhos e tipos de mapa, vitória |
| [02-construcoes.md](02-construcoes.md) | Todas as construções (incluindo Doca e pesca, Moinho, Serraria, Posto avançado, Torre de vigia, Biblioteca, Cantaria, Cidadela): números, função, regras de cada tipo e como o desenho muda por era |
| [03-unidades.md](03-unidades.md) | Todas as unidades: números, habilidades, contras e quais pesquisas valem para cada uma |
| [04-eras.md](04-eras.md) | As 5 eras: custo, tempo, Base em cada era e o que cada uma libera |
| [05-pesquisas.md](05-pesquisas.md) | Ferreiro (3 níveis) e pesquisas da cidade (Base, Depósito, Quartel, Estábulo, Capela, Oficina) |
| [06-azul-e-vermelho.md](06-azul-e-vermelho.md) | Tudo o que muda entre o time Azul e o Vermelho (regras, IA, visual) |
| [07-ia-e-dificuldades.md](07-ia-e-dificuldades.md) | Como a IA pensa e a tabela completa das dificuldades |
| [08-modos-e-controles.md](08-modos-e-controles.md) | Modos de jogo (incluindo os de Debug), tipos de mapa e código do mapa, controles de PC e celular, salvar, app offline |
| [09-divergencias.md](09-divergencias.md) | Pontos em que o código, os textos do jogo e o README antigo não batem |
| [10-caca.md](10-caca.md) | Caça (v0.104.0): dezessete bichos, quais em cada mapa, carcaça, Caçador, opções e Debug |
| [11-pendencias-age1.md](11-pendencias-age1.md) | O que o Age of Empires 1 tem e o nosso não: possíveis pendências, sem compromisso |
| [12-reliquias.md](12-reliquias.md) | Relíquias: baús, guardiões, Monge, escolta dos Templários e bônus |
| [13-aldeias.md](13-aldeias.md) | Aldeias neutras: aliança, Emboscador, tomada e destruição |
| [14-ideias-de-futuro.md](14-ideias-de-futuro.md) | Ideias de futuro do Gabriel: futuro, esperando decisão e descartado |
- [15-construcoes-por-civilizacao.md](15-construcoes-por-civilizacao.md): proposta do que cada civilização reaproveita e tem de próprio (27/12).
- [16-plano-egito-jogavel.md](16-plano-egito-jogavel.md): plano do Egito jogável em 28 partes (27/12).

## Convenções

- **Casa** = um quadrado do mapa. Distâncias, alcances e velocidades estão em casas (velocidade em casas por segundo).
- **Tipo interno** = o nome usado no código (`soldier`, `stonetower` etc.). Alguns são diferentes do nome no jogo: `soldier` é o Lanceiro, `stonetower` é a Balista, `keep` é a Base do Azul e `camp` a do Vermelho.
- **Eras** em algarismos romanos (I a V). "Era II" numa construção quer dizer que ela só aparece a partir da Era II.
- **Azul** = time 0 (você, na partida normal). **Vermelho** = time 1 (sempre a IA).

## Como manter

- Valores de unidades, prédios, pesquisas, eras e dificuldades: `js/config.js` (`UNITS`, `BUILDINGS`, `TECHS`, `CITY_TECHS`, `AGES`, `DIFFICULTY`, `SIGHT`, `MARKET`, `MINE`, `DEEP_MINE`, `FISH`, `HEIGHT`, `ELITE`, `LIBRARY`, `OUTPOST`, `WATCH`, `MILL`, `SAW`, `STANCE`, `ANIMALS`, `FAUNA`). Tipos de mapa: `MAP_TYPES` em `js/map.js`.
- Fórmulas de combate: `js/combat.js` (`attackOf`, `updateBuildingDefense`). Coleta, obra e conserto: `js/units.js`. Eras, pesquisas, mercado e colocação: `js/buildings.js`. IA: `js/enemy.js` e `js/intel.js`.
- As tabelas de números foram geradas lendo `js/config.js` diretamente, para evitar erro de cópia.
