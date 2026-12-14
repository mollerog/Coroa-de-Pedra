# Etapa 5B — Militares e cerco

## Resumo
A cor do time continua nos mesmos lugares: tabardo, túnica, manta e pluma.

- **Lanceiro:** a proteção muda com a era.
  - I–II: gibão acolchoado, gorro de couro e escudo redondo com borda de madeira.
  - III: cota de malha e elmo cônico com nasal.
  - IV: peito de placa, elmo fechado com viseira e escudo de pipa.
  - V: igual à IV, com friso dourado.
  - Com **Lança longa**, a haste vai de 32 para 41 px e ganha uma flâmula do time.
- **Arqueiro:**
  - Capuz até a Era III e chapéu de ferro a partir da IV. Gola de couro a partir da III, e penas na aljava.
  - No combate, a corda vai sendo puxada enquanto a recarga corre (`u.cooldown`), com a flecha encaixada. Ao soltar, o corpo recua um pouco.
  - Com **Arco longo**, o arco passa da cabeça.
- **Cavaleiro:**
  - O galope sobe e desce o corpo e balança o rabo.
  - Na Era IV, ganha manta mais longa, armadura de placa e elmo fechado. Na Era V, a barra da manta fica dourada.
  - Com **Barda**, ganha placas no pescoço, na testa e no peito do cavalo.
- **Catapulta:** com **Contrapeso**, ganha uma caixa grande com cintas de ferro, pendurada, que sobe no disparo.
- **Curandeiro:** bolsa de ervas.
- **Arcabuzeiro:** bandoleira com cargas.

## Ficou de fora
- **Explorador:** ainda não está na main. Quando chegar, entra no mesmo estilo.
- Vista de costas e mudanças na morte, como combinado.

## Testes
- **Galeria:** 5 eras e o time inimigo × 10 poses (ataque, preparo, disparo, galope), com e sem as 4 pesquisas, nos zooms 1,9 e 0,6.
- **Partida rodando sozinha:** 100 s com 48 militares e as pesquisas ligadas. Houve combate de verdade, e nenhum erro de JS.

## Desempenho (CPU 4× mais lenta)
- **Custo de cada unidade, sem pesquisas:**
  - Lanceiro: igual.
  - Arqueiro: +15%.
  - Arcabuzeiro: +15%.
  - Cavaleiro: +10–20%.
  - Catapulta e curandeiro: iguais.
- **Cena da multidão:** main 43,2 ms e 5B 38,0 ms. A diferença está dentro do ruído, que é de ~10–15%.

## Mecânica
Só `js/render/sprites.js` mudou. Nenhuma hitbox, alcance, vida ou IA foi alterada, e os ícones continuam saindo de `drawUnit`.
