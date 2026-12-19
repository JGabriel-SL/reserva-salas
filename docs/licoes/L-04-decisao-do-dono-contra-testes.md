# L-04 · Uma decisão do dono contradizia testes que já existiam

- **Data e lab:** 28/11, SPEC-002 (cancelar reserva). Lab: a confirmar.
- **Ferramenta e modelo:** Claude Code (Opus 5.5)

**O que aconteceu (com evidência):** a pergunta P5 era se "ana" e "Ana" são o mesmo responsável. O
dono respondeu: "Sim, Ana e ana são o mesmo responsável, na verdade, mantem o padrão de deixar sempre
em UPPERCASE".

Gravar o nome sempre em maiúsculas mudaria a SPEC-001 e quebraria dois testes que já existiam:
- `test/reservas.test.js:19` espera `'prof.ana'`;
- `test/app.test.js:33` espera `'prof.bruno'`.

O `AGENTS.md` proíbe alterar teste para ele passar. A saída foi aplicar o UPPERCASE só na comparação
(CA-6) e deixar a gravação em maiúsculas como pergunta aberta na SPEC-002. Essa interpretação foi
tomada pelo agente, que avisou o dono depois, e não antes.

**Esperado:**
1. Antes de registrar a resposta do dono na SPEC, conferir se ela bate com os testes e as SPECs que já existem.
2. Se não bater, voltar ao dono com a escolha explícita: "só comparar" ou "gravar em maiúsculas, o que muda a SPEC-001 e dois testes".

**Por que aconteceu:**
- A resposta do dono foi dada em linguagem solta e misturava duas regras: comparar e gravar.
- O agente conferiu os testes, o que estava certo, mas escolheu a interpretação sozinho em vez de perguntar.

**Sugestão:** não criar regra nova. O `AGENTS.md` já cobre este caso:
- "Se algo estiver ambíguo, pergunte antes de codar";
- "Se o teste parece errado, pare e pergunte".

A falha foi não seguir essas regras. O certo era perguntar ao dono, antes de chamar o `construtor`:
"só comparar em maiúsculas, ou também gravar, o que muda a SPEC-001 e dois testes?".
Se o problema se repetir, aí vale escrever no `AGENTS.md` que uma resposta do dono que contradiz teste existente também é ambiguidade.

**Virou regra?** não. A regra já existe no `AGENTS.md`, e esta lição registra que ela não foi seguida.
