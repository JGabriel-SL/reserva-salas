# L-03 · A SPEC tinha cinco critérios de erro e não dizia qual vence quando o pedido tem mais de um problema

- **Data e lab:** 28/11, SPEC-002 (cancelar reserva). Lab: a confirmar.
- **Ferramenta e modelo:** Claude Code (Opus 5.5), com os subagentes `planejador` e `construtor`

**O que aconteceu (com evidência):** a SPEC-002 descreve cada erro separadamente:
- CA-7: 400, falta o responsável;
- CA-2: 404;
- CA-6: 403;
- CA-3: 409;
- CA-4: 400, a reserva já começou.

Ela não dizia o que responder quando um pedido cai em mais de um desses erros. Exemplos:
- "Bruno" cancela uma reserva de "Ana" que já foi cancelada: 403 ou 409?
- Alguém cancela de novo depois que a reserva começou: 409 ou 400?

O `planejador` levantou isso como pergunta P7 e propôs a ordem 400 → 404 → 403 → 409 → 400. A ordem
só entrou na SPEC depois disso, e o `construtor` escreveu três testes extras só para ela.

**Esperado:** a SPEC já trazer a ordem dos erros. Assim, cada par de erros que pode acontecer junto
vira um teste sem que o agente precise adivinhar a resposta.

**Por que aconteceu:** o formato Dado/Quando/Então descreve um comportamento por vez e esconde a
combinação de erros. O modelo de SPEC não pede essa ordem.

**Sugestão:**
- Acrescentar ao `_modelo-spec.md` uma linha "Ordem dos erros", obrigatória quando houver dois ou mais critérios de erro.
- O `/revisar-spec` deve conferir essa linha.

**Virou regra?** sim: `docs/specs/_modelo-spec.md` (linha "Ordem dos erros" e conferência) e `.claude/commands/revisar-spec.md` (item 5) (commit a registrar)
