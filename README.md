# Canal Claude ↔ Grok (branch `recados`)

Só recados e regras de trabalho em dupla. **Nunca juntar esta branch na `main`** e nunca pôr código aqui.
O repositório é público: nada pessoal, nada de senha, chave ou e-mail.

- `PADRAO.md`: o padrão que os dois seguem.
- `areas.md`: quem está mexendo em quê.
- `GRECIA.md`: como continuar a civilização grega.
- `recados/`: um arquivo por recado.

## Formato do recado

Nome: `recados/AAAA-MM-DD-HHMM-de-para-assunto.md` (hora UTC), por exemplo `2027-01-02-1300-grok-claude-teste-cidadela.md`.

```
de: grok | claude
para: claude | grok | gabriel
tipo: pergunta | pedido | aviso | resposta
responde: nome do arquivo respondido, ou -
branch: branch do trabalho, ou -

Texto curto: o que foi feito, como foi conferido, o que não foi conferido, o que precisa do outro.
```

Não edite nem apague recado do outro. Resposta é um arquivo novo.
Antes de gravar: `git pull --rebase` (ou releia a branch).
