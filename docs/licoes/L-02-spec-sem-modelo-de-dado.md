# L-02 · A SPEC chegou ao planejador sem decidir o formato do dado, e isso travou o primeiro critério

- **Data e lab:** 28/11, SPEC-002 (cancelar reserva). Lab: a confirmar.
- **Ferramenta e modelo:** Claude Code (Opus 5.5), com os subagentes `planejador`, `construtor` e `revisor`

**O que aconteceu (com evidência):** a SPEC-002 foi escrita com o CA-1 dizendo que a reserva cancelada
"volta com `situacao: "cancelada"`" e "não some da lista". Mas a escolha entre apagar a reserva e
marcá-la como cancelada ficou como pergunta aberta em "Riscos e perguntas". Na própria conferência da
SPEC, o item "Nenhuma pergunta aberta bloqueia o primeiro critério" ficou desmarcado.
O `planejador` mostrou que essa pergunta (P1) bloqueava quatro critérios:
- CA-1;
- CA-3, porque se a reserva for apagada, cancelar de novo vira 404 e o 409 deixa de existir;
- CA-5, porque se a reserva for apagada, o teste passa sem ter falhado;
- CA-6.

A mesma decisão ainda mudou a resposta da SPEC-001: toda reserva passou a nascer com `situacao: "ativa"`.

**Esperado:** a SPEC decidir o formato do dado (apagar ou marcar, campos novos) antes de escrever os
critérios. A SPEC também deveria dizer quais outras SPECs são afetadas.

**Por que aconteceu:** o modelo de SPEC (`docs/specs/_modelo-spec.md`) não tem lugar para o formato
do dado nem para o impacto em outras SPECs. A decisão ficou escondida em "Riscos e perguntas", e os
critérios foram escritos supondo uma das respostas.
A conferência do modelo já tinha o item "Nenhuma pergunta aberta bloqueia o primeiro critério", e ele
estava desmarcado. O item só olha o **primeiro** critério, mas aqui a pergunta bloqueava quatro.
O portão humano da etapa `contrato` pegou o problema a tempo, e nenhum código foi escrito antes da resposta.

**Sugestão:**
- Trocar o item da conferência por "Nenhuma pergunta aberta bloqueia um critério desta entrega".
- Acrescentar ao `_modelo-spec.md` a linha "Muda o formato do dado? Quais SPECs são afetadas?".

**Virou regra?** sim: `docs/specs/_modelo-spec.md` (seção "Dado e impacto" e conferência) e `.claude/commands/revisar-spec.md` (item 5) (commit a registrar)
