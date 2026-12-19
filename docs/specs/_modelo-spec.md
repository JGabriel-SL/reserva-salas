# SPEC-00N · <título curto, com verbo>

- **Situação:** rascunho | em revisão | aprovada
- **Dono:** <quem decide sobre esta funcionalidade>

## Problema
<Qual problema, de quem, e como sabemos que ele existe. Duas a quatro frases, sem falar de solução.>

## Quem usa
<Perfis, quantidade, frequência.>

## Dado e impacto
<Muda o formato do dado (campo novo, apagar ou marcar)? Quais outras SPECs são afetadas? Decida aqui, antes dos critérios. (L-02)>

## Critérios de aceite
Um critério por comportamento. Sempre no formato Dado / Quando / Então, com o resultado observável.
- **CA-1** · Dado <situação>, quando <ação>, então <resultado observável: status, mensagem, dado>.
- **CA-2** · …

Ordem dos erros (obrigatória com dois ou mais critérios de erro; L-03): quando um pedido tem mais de um
problema, vale o primeiro desta ordem: <ex.: 400 (campo faltando) → 404 → 403 → 409>.

## Fora de escopo
<O que parece fazer parte, mas não entra agora. Proteja a entrega do "já que estamos aqui".>

## Riscos e perguntas
<O que ninguém decidiu ainda. Pergunta sem resposta bloqueia a implementação do critério afetado.>

---
Conferência antes de aprovar (ou rode `/revisar-spec` no Claude Code):
- [ ] Todo critério vira um teste automático sem interpretação
- [ ] Há pelo menos um caso de erro e um caso de borda
- [ ] "Fora de escopo" tem pelo menos um item
- [ ] Nenhuma pergunta aberta bloqueia um critério desta entrega (L-02)
- [ ] "Dado e impacto" diz se o formato do dado muda e quais SPECs são afetadas (L-02)
- [ ] Com dois ou mais critérios de erro, a ordem dos erros está escrita (L-03)
