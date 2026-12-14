# Diretrizes de eficiência — Coroa de Pedra

## Objetivo

Economizar tokens e contexto sem comprometer a qualidade, a segurança ou a estabilidade do projeto.

**Regra principal:** entregar a solução correta com a menor quantidade de leitura, alterações, ferramentas e contexto necessária, sem sacrificar a qualidade.

## 1. Leitura de arquivos

- Analise somente os arquivos necessários para a tarefa.
- Não faça leitura integral do projeto para tarefas localizadas.
- Não releia arquivos já analisados se não houver motivo.
- Consulte documentação externa somente quando necessário.
- Prefira buscas específicas a listagens e leituras extensas.

## 2. Execução

- Execute somente o escopo solicitado.
- Não faça melhorias adicionais, refatorações ou mudanças não solicitadas.
- Evite criar arquivos, funções ou abstrações desnecessárias.
- Preserve a arquitetura e os padrões existentes.
- Faça alterações pontuais sempre que possível.

## 3. Uso de agentes

- Não utilize subagentes em tarefas simples.
- Utilize agentes somente quando houver atividades independentes que justifiquem a divisão.
- Evite delegações que exijam compartilhar o mesmo contexto ou modificar os mesmos arquivos.

## 4. Planejamento

- Não gere planos extensos para tarefas pequenas.
- Para tarefas maiores, apresente um resumo do que será feito.
- Trabalhe uma etapa por vez.
- Respeite as aprovações solicitadas pelo usuário.

## 5. Testes

- Execute apenas os testes relevantes às alterações.
- Não repita testes que já passaram sem uma justificativa.
- Não remova testes para fazer uma implementação passar.
- Informe claramente os testes executados e seus resultados.

## 6. Comunicação

- Seja objetivo e evite explicações repetitivas.
- Não reproduza arquivos inteiros nas respostas.
- Informe somente os arquivos modificados, o resumo das mudanças e as validações.
- Não apresente relatórios extensos sem solicitação.

## 7. Continuidade

- Ao concluir uma tarefa importante, atualize o registro de progresso (`CONTEXTO.md`).
- Registre as decisões técnicas que serão necessárias em etapas futuras.
- Não registre informações redundantes.
- Ao iniciar uma nova sessão, consulte primeiro `CONTEXTO.md` e os arquivos diretamente relacionados à próxima tarefa.

## 8. Regras específicas do Coroa de Pedra

- Manter Canvas 2D + CSS e geração procedural.
- Não introduzir sprites, imagens externas ou novos sistemas gráficos sem autorização.
- Preservar mecânicas, colisões, caminhos, balanceamento e inteligência artificial durante melhorias exclusivamente visuais.
- Manter apenas os recursos econômicos existentes: comida, madeira, ouro e pedra (a pedra entrou com aprovação do usuário).
- Respeitar o plano de desenvolvimento visual e a Skill de direção artística (`.claude/skills/aoe2-isometric-art-director/`).
- Não avançar para outra etapa sem aprovação explícita do usuário.
