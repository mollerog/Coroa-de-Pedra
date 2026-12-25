# Plano de execução das correções de arte
25/12/2026. **Aguardando aprovação do Gabriel. Nada foi começado.**

## Regras
1. Uma alteração por vez. A próxima só começa depois que a atual terminar.
2. Uma alteração = uma construção, uma era, uma mudança. Aprovação de uma não vale para outra construção nem para outra era.
3. Sem um "aprovo" explícito, o original fica. Resposta ambígua: eu pergunto.
4. Nenhuma versão anterior é descartada, inclusive propostas reprovadas e ajustes.
5. Aprovar a arte não autoriza integrar nem publicar. Isso é um pedido à parte.

## Fluxo de cada alteração
1. **Proposta em branch separada**, feita no código de verdade do jogo, não em desenho à parte. Assim o que você aprova é o que entra.
2. **Comparação** enviada a você, com o desenho atual da `main` à esquerda e a proposta à direita:
   - mesma escala, resolução, fundo e luz;
   - cabeçalho com construção, era, cor do time e alteração;
   - os dois times, e o espelhado quando houver;
   - uma ampliada e uma no tamanho real do celular (zoom 0,6), com vizinhos no mapa quando ajudar;
   - texto curto: o que mudou e por quê;
   - estados derivados que a mudança afete (obra, dano, ruína).
3. **Sua resposta:**
   - aprovo: registro e aplico;
   - ajustar: nova versão, numerada, e nova comparação;
   - reprovo: o original fica, a proposta vai só para o registro.
4. **Aplicação** (só se aprovado): o mesmo código da imagem, na branch de correções.
5. **Verificação:** a imagem aplicada tem de ser igual à aprovada, pixel a pixel, e a trava de arte tem de acusar mudança só nas peças daquela alteração. Qualquer outra diferença para tudo e eu aviso.
6. **Referência protegida:** só depois do passo 5 a mudança entra em `mudancasAprovadas`, e a peça nova na cobertura da trava. A referência geral continua na v0.141.0.

## Registro
`docs/arte/aprovacoes.md` (criado na primeira alteração): número, construção, era, versão da proposta, data e hora, suas palavras, resultado, commit e imagens. Cada proposta guarda a imagem e o commit, aprovada ou não.

## Versões antigas no Debug vitrine
Continua a regra do projeto: entram só desenhos publicados (ou que você pedir), quando o desenho muda de verdade. Propostas reprovadas ficam no registro, não na vitrine.

## Ordem proposta (depende das suas decisões sobre a auditoria)
| # | Alteração | Aprovações | Observação |
|---|---|---|---|
| 1 | Monumento do Saber: cor do time (O3) | 1 | Primeiro por ser pequena e testar o fluxo |
| 2 | Oficina de cerco, Era III (O1) | 1 | Desenho novo, deve pedir mais ajustes |
| 3 | Cidadela: reforço de pedra (O2) | 2 (Era IV e V) | Sem pressa |
| 4 | Faixa na cumeeira (D2), só se você mantiver o pedido | muitas | Uma por construção e era. São dezenas (não contei); decido o escopo com você antes |

Ajustes de texto (D1, O4 e a correção do O2 no relatório) não são arte: um "pode" seu basta, sem comparação.

## Riscos e pontos cegos
- **Função compartilhada:** telhado e peças comuns desenham várias construções. Mudar uma função pode mexer em outra sem querer. A trava pega isso no passo 5.
- **Branch parada:** as correções aprovadas não aparecem no jogo até você autorizar publicar. Quanto mais tempo separadas, maior o risco de conflito com outras mudanças na `main`. Sugiro revisar isso a cada duas ou três aprovações.
- **Celular:** lado a lado fica pequeno na tela em pé. Se não der para julgar, mando a versão empilhada.
- **Ritmo:** o D2, se mantido, é o que pode arrastar o processo.
