# SPEC-002 · Cancelar reserva

- **Situação:** implementada · CA-1 a CA-7 com teste (`npm test` verde)
- **Dono:** coordenação do curso

## Problema
Hoje, quando um professor desiste de uma sala, ele avisa a secretaria por e-mail, e muitas vezes
nem avisa. A sala continua ocupada na agenda, e outro professor que precisava dela recebe conflito
(SPEC-001, CA-2) num horário que, na prática, está livre.

## Quem usa
Professores, para cancelar as próprias reservas. São cerca de 80 professores e 3 salas.
A secretaria consulta a agenda e precisa ver o que foi cancelado.

## Critérios de aceite
Rota: `POST /reservas/:id/cancelamento`, com corpo `{ "responsavel": "<nome>" }`.
Toda reserva nasce com `situacao: "ativa"`. Ao ser cancelada, ela **não é apagada**: passa a ter `situacao: "cancelada"`.

- **CA-1** · Dado uma reserva futura de id 1 feita por "Ana", quando "Ana" cancela a reserva 1,
  então recebo 200 e a reserva volta com `situacao: "cancelada"`. Em `GET /reservas`, ela aparece
  com essa mesma situação e **não** some da lista.
- **CA-2** · Dado que não existe reserva de id 99, quando peço para cancelar a reserva 99,
  então recebo 404 com a mensagem `Reserva não encontrada: 99`. Um id que não é número
  (ex.: `abc`) também recebe 404 (`Reserva não encontrada: abc`).
- **CA-3** · Dado uma reserva já cancelada, quando peço para cancelar de novo, então recebo 409
  com a mensagem `Reserva já cancelada`.
- **CA-4** · Dado uma reserva que começa às 14h, quando peço para cancelar às 14h ou depois,
  então recebo 400 com a mensagem `Não é possível cancelar reserva que já começou`.
  Às 13h59, o cancelamento é aceito. Não há antecedência mínima.
- **CA-5** · Dado uma reserva de "Ana" no lab-1 das 14h às 16h que foi cancelada, quando "Bruno"
  pede o lab-1 das 14h às 16h, então a reserva dele é criada (201). Uma reserva cancelada não conta
  como conflito.
- **CA-6** · Dado uma reserva de "Ana", quando "Bruno" pede para cancelá-la, então recebo 403 com
  a mensagem `Só o responsável pode cancelar a reserva`, e a reserva continua ativa.
  Os nomes são comparados em maiúsculas: "ana", "Ana" e "ANA" são o mesmo responsável.
- **CA-7** · Dado um pedido de cancelamento sem `responsavel`, então recebo 400 com
  `Campos obrigatórios: responsavel`.

Quando um pedido tem mais de um problema, vale o primeiro desta ordem:
400 (falta `responsavel`) → 404 → 403 → 409 → 400 (já começou).

## Fora de escopo
- Login e autenticação de verdade. O `responsavel` informado no pedido é aceito como verdadeiro.
- A secretaria cancelar em nome de um professor.
- Desfazer um cancelamento.
- Cancelar várias reservas de uma vez ou cancelar uma série recorrente.
- Motivo do cancelamento e data do cancelamento (`canceladaEm`).
- Avisar por e-mail quem tinha a reserva ou quem estava esperando a sala.
- Remarcar ou editar uma reserva.

## Decisões (dono, 2026-11-28)
- **Marcar em vez de apagar:** a secretaria vê o histórico, e o id (`reservas.length + 1`) não se repete.
  Isso muda a resposta da SPEC-001, porque toda reserva passa a ter `situacao`.
- **Prazo:** só dá para cancelar antes do início (`agora < inicio`). Isso é coerente com a SPEC-001.
- **Responsável sem login:** o risco de alguém digitar o nome de outra pessoa **foi aceito** até existir login.
- **Rota:** `POST /reservas/:id/cancelamento`, porque alguns clientes descartam o corpo de um `DELETE`.
- **Nomes:** a comparação é feita em maiúsculas.

## Riscos e perguntas
- **Gravar o nome em maiúsculas:** o dono pediu o padrão UPPERCASE. Nesta SPEC, ele vale só para a
  **comparação**. Gravar em maiúsculas na criação mudaria a SPEC-001 e quebraria dois testes que já
  existem (`test/reservas.test.js` e `test/app.test.js`, que esperam `prof.ana` e `prof.bruno`).
  *Aberta: decidir numa mudança da SPEC-001.*
- **Dependência (resolvida):** o CA-5 dependia do CA-2 da SPEC-001. Foi implementado depois dele, e o
  teste falhou (409 !== 201) antes do código.

---
Conferência antes de aprovar (ou rode `/revisar-spec` no Claude Code):
- [x] Todo critério vira um teste automático sem interpretação
- [x] Há pelo menos um caso de erro e um caso de borda (erros: CA-2, CA-3, CA-6, CA-7; borda: CA-4)
- [x] "Fora de escopo" tem pelo menos um item
- [x] Nenhuma pergunta aberta bloqueia o primeiro critério
