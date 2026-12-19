---
name: mensagem-de-erro
description: Como escrever mensagem de erro da API neste projeto (diz o que aconteceu, cita o dado e diz o que fazer). Use sempre que for criar ou alterar um retorno { status, erro } em src/.
---
# Mensagem de erro no padrão do projeto

## Regras
- A mensagem diz **o que aconteceu** e, quando der, **o que fazer**: `Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00`.
- Cite o dado do pedido que causou o erro (id, sala, campo, horário): `Reserva não encontrada: 99`, `Sala não encontrada: lab-9`.
- Em português, sem jargão técnico, sem stack trace e sem dado de outra pessoa além do necessário.
- Uma frase curta. O status HTTP já diz o tipo do erro; a mensagem explica o caso.
- Se a SPEC fixa o texto exato, use esse texto. Mudar a mensagem é mudar a SPEC primeiro.
- O erro mora em `src/reservas.js` (regra de negócio). `src/app.js` só repassa `{ erro }`.

## Modelo
```js
// src/reservas.js
if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };
```

```js
// test/reservas.test.js: o teste confere a mensagem, não só o status
test('sala inexistente devolve 404 citando a sala', () => {
  const r = criarReserva([], pedido({ sala: 'lab-9' }), AGORA);
  assert.equal(r.status, 404);
  assert.match(r.erro, /lab-9/);
});
```

## Evite
- `Erro`, `Requisição inválida`, `Algo deu errado`: não dizem o que fazer.
- Mensagem que serve para qualquer pedido: um teste que só casa com ela passa sem o código novo.

## Antes de entregar
1. O teste do critério confere o texto (ou um trecho com o dado) da mensagem.
2. A mensagem bate com a SPEC, quando a SPEC fixa o texto.
