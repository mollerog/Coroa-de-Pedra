# Trava de arte: regras e pendências

Etapa 0 aprovada pelo Gabriel em 25/12/2026; Etapa 1 (documentos) aprovada no mesmo dia. A Etapa 2 depende de autorização explícita.

## Regras

- Toda variante nova que for aprovada entra na cobertura da trava (`tools/arte/trava/cena.js`) antes de o trabalho ser dado como concluído, e `REFERENCIAS.md` é regerado (`--lista`).
- Candidata só vira aprovada depois da avaliação visual do Gabriel.
- A branch da trava não é publicada nem integrada sem autorização dele.

## No GitHub (na `main` desde 26/12)

- A trava roda em todo push (job "trava de arte"). Falha com diferença nova, peça sem família ou erro técnico.
- `aguardando.json` lista o que difere e o Gabriel ainda não avaliou. Não é aprovação: passa só na aparência exata anotada, com aviso em toda execução. Só entra ali o que ele ainda vai olhar.
- `equivalentes.json`: peça aprovada ou em espera que sai com poucos pixels diferentes (invisíveis) em outra máquina. Só entra depois de comparar os pixels.
- `--so` filtra o relatório, mas desenha a lista inteira: há desenho que depende das peças anteriores.

## v0.141.1 (pirâmides selecionáveis, branch `feat/egito-piramides`, 672854b)

Comparada com a referência (v0.141.0): 8.010 de 8.011 peças idênticas, sem erro técnico. A única diferença é `tela/menu`, e ela vem só do número da versão (trocar apenas o número na referência gera a mesma imagem). Nenhum desenho mudou. A branch muda o comportamento (toque, painel e contorno de seleção).

Recomendação (não aplicada):
1. Não manter uma segunda referência: ela não acrescenta desenho nenhum e criaria duas verdades. Quando a v0.141.1 for autorizada a entrar na `main`, avançar a referência única para esse commit.
2. Feito em 25/12, autorizado pelo Gabriel: na captura do menu, o número da versão vira `0.0.0` e a data vira `00/00/0000`. O resto da linha e do menu continua comparado. Testado com outra data (8.011 peças, zero diferença) e com texto e cor alterados (detectados).
3. O contorno branco da pirâmide selecionada não está coberto. Se for aprovado, entra como variante.

## Desenhos feitos fora do jogo: captura repetível (solução futura, não aplicada)

Hoje eles são protegidos pela cópia em `originais/` e pelo `SHA256SUMS`, não por pixel. Os scripts sobem uma partida inteira (`startGame`, semente de mapa sorteada) e fotografam a tela com o chão junto; vários têm caminho de navegador ou de repositório fixo no código.

Teste com pirâmides e templo (cópias temporárias, originais intactos): fixando `Math.random` imediatamente antes de `startGame` e desligando o cache de desenho e o `requestIdleCallback`, as pirâmides saíram idênticas em 3 de 3 execuções; o templo continuou variando. Fixar só a semente não basta.

Plano, quando autorizado:
1. Extrair de cada script aprovado só a função de desenho para um módulo em `tools/arte/trava/externos/`, sem tocar no original.
2. Desenhar cada peça na trava como as do jogo: fundo transparente, sem partida, sem chão, `G.time` fixo.
3. Conferir uma única vez, lado a lado e por olho do Gabriel, que o módulo extraído é igual à imagem aprovada. Daí em diante vale o hash.
4. A comparação roda contra o commit de referência, para uma mudança no `build-kit.js` aparecer nessas peças também.
