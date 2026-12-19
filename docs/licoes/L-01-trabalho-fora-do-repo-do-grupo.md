# L-01 · A SPEC-002 foi feita no clone do template, sem commit e antes dos critérios de que ela dependia

- **Data e lab:** 18/12, Labs 1, 3 e 4
- **Ferramenta e modelo:** Claude Code (Opus 5.5)

**O que aconteceu (com evidência):**
- O `origin` do clone apontava para `github.com/Garage4Labs/reserva-salas`, o template da turma, e não
  para o repositório do grupo. Sem o repositório do grupo não havia como abrir PR nem rodar o CI.
- Todo o trabalho da SPEC-002 estava sem commit, na branch `spec-002-cancelar-reserva`.
- `src/reservas.js` ainda tinha `// TODO CA-3` e `// TODO CA-2`: os critérios da SPEC-001 (Labs 1 e 3)
  não estavam feitos, e o CA-5 da SPEC-002 ficou travado porque depende do CA-2.

**Esperado:** repositório do grupo criado a partir do template (Lab 1, passo 0), um commit ou PR por lab, e
os critérios implementados na ordem das dependências (CA-3 e CA-2 da SPEC-001 antes da SPEC-002).

**Por que aconteceu:** o fluxo (`docs/fluxo.yaml`) não tinha nenhuma condição de entrada. Nada impedia
o construtor de começar uma SPEC com dependências pendentes, nem de trabalhar fora do repositório do grupo.

**Sugestão:** dar à etapa `construcao` do fluxo uma condição de entrada: a branch está no repositório do grupo
(`git remote -v` não aponta para o template) e os critérios de que a SPEC depende já têm teste verde.

**Virou regra?** sim: `docs/fluxo.yaml`, etapa `construcao`, campo `entrada` (commit a registrar)
