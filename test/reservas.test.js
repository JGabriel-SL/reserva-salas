// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva, cancelarReserva } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/);
});

test('CA-3: borda, reserva que começa exatamente agora é aceita (201)', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

// CA-2: já existe uma reserva no lab-1 das 14h às 16h, feita por prof.ana.
const existente = () => criarReserva([], pedido(), AGORA).reserva;

test('CA-2: horário sobreposto (15h às 17h) na mesma sala devolve 409', () => {
  const r = criarReserva(
    [existente()],
    pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00', responsavel: 'prof.bruno' }),
    AGORA,
  );
  assert.equal(r.status, 409);
  assert.match(r.erro, /lab-1/);
});

test('CA-2: horário por dentro de outra reserva (14h30 às 15h30) devolve 409', () => {
  const r = criarReserva(
    [existente()],
    pedido({ inicio: '2026-12-01T14:30:00-03:00', fim: '2026-12-01T15:30:00-03:00', responsavel: 'prof.bruno' }),
    AGORA,
  );
  assert.equal(r.status, 409);
});

test('CA-2: borda, horário encostado (16h às 18h) não é conflito', () => {
  const r = criarReserva(
    [existente()],
    pedido({ inicio: '2026-12-01T16:00:00-03:00', fim: '2026-12-01T18:00:00-03:00', responsavel: 'prof.bruno' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-2: outra sala no mesmo horário não é conflito', () => {
  const r = criarReserva([existente()], pedido({ sala: 'lab-2', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 201);
});


describe('SPEC-002 · cancelar reserva', () => {
  test('SPEC-002: reserva nova nasce com situacao "ativa"', () => {
    const r = criarReserva([], pedido(), AGORA);
    assert.equal(r.status, 201);
    assert.equal(r.reserva.situacao, 'ativa');
  });

  // Dado: uma reserva futura (14h) de id 1 feita por "Ana"; AGORA é 08h do mesmo dia.
  const reservaDaAna = (extra = {}) => ({
    id: 1,
    sala: 'lab-1',
    inicio: new Date('2026-12-01T14:00:00-03:00').toISOString(),
    fim: new Date('2026-12-01T16:00:00-03:00').toISOString(),
    responsavel: 'Ana',
    situacao: 'ativa',
    ...extra,
  });

  test('CA-7: pedido de cancelamento sem responsavel devolve 400', () => {
    const r = cancelarReserva([reservaDaAna()], '1', {}, AGORA);
    assert.equal(r.status, 400);
    assert.equal(r.erro, 'Campos obrigatórios: responsavel');
  });

  test('CA-7: sem responsavel vale antes do 404 (ordem das checagens)', () => {
    const r = cancelarReserva([], '99', { responsavel: '' }, AGORA);
    assert.equal(r.status, 400);
    assert.equal(r.erro, 'Campos obrigatórios: responsavel');
  });

  test('CA-2: cancelar reserva inexistente devolve 404', () => {
    const r = cancelarReserva([reservaDaAna()], '99', { responsavel: 'Ana' }, AGORA);
    assert.equal(r.status, 404);
    assert.equal(r.erro, 'Reserva não encontrada: 99');
  });

  test('CA-2: id que não é número devolve 404 com o texto original', () => {
    const r = cancelarReserva([reservaDaAna()], 'abc', { responsavel: 'Ana' }, AGORA);
    assert.equal(r.status, 404);
    assert.equal(r.erro, 'Reserva não encontrada: abc');
  });

  test('CA-1: responsável cancela reserva futura e recebe 200 com situacao "cancelada"', () => {
    const existentes = [reservaDaAna()];
    const r = cancelarReserva(existentes, '1', { responsavel: 'Ana' }, AGORA);
    assert.equal(r.status, 200);
    assert.equal(r.reserva.id, 1);
    assert.equal(r.reserva.situacao, 'cancelada');
    assert.equal(r.reserva.responsavel, 'Ana');
    // função pura: o array recebido não muda
    assert.equal(existentes.length, 1);
    assert.equal(existentes[0].situacao, 'ativa');
  });

  test('CA-3: cancelar reserva já cancelada devolve 409', () => {
    const r = cancelarReserva([reservaDaAna({ situacao: 'cancelada' })], '1', { responsavel: 'Ana' }, AGORA);
    assert.equal(r.status, 409);
    assert.equal(r.erro, 'Reserva já cancelada');
  });

  test('CA-6: outra pessoa tenta cancelar e recebe 403; a reserva continua ativa', () => {
    const existentes = [reservaDaAna()];
    const r = cancelarReserva(existentes, '1', { responsavel: 'Bruno' }, AGORA);
    assert.equal(r.status, 403);
    assert.equal(r.erro, 'Só o responsável pode cancelar a reserva');
    assert.equal(existentes[0].situacao, 'ativa');
  });

  test('CA-6: nomes comparados em maiúsculas ("ana" e "ANA" cancelam reserva de "Ana")', () => {
    for (const nome of ['ana', 'ANA', 'Ana']) {
      const r = cancelarReserva([reservaDaAna()], '1', { responsavel: nome }, AGORA);
      assert.equal(r.status, 200, `"${nome}" deveria cancelar`);
      assert.equal(r.reserva.responsavel, 'Ana'); // o nome gravado não muda
    }
  });

  test('CA-6: ordem das checagens, 404 vem antes de 403 e 403 antes de 409', () => {
    assert.equal(cancelarReserva([reservaDaAna()], '99', { responsavel: 'Bruno' }, AGORA).status, 404);
    const r = cancelarReserva([reservaDaAna({ situacao: 'cancelada' })], '1', { responsavel: 'Bruno' }, AGORA);
    assert.equal(r.status, 403);
  });

  test('CA-4: cancelar às 14h00 (no início) devolve 400', () => {
    const r = cancelarReserva([reservaDaAna()], '1', { responsavel: 'Ana' }, new Date('2026-12-01T14:00:00-03:00'));
    assert.equal(r.status, 400);
    assert.equal(r.erro, 'Não é possível cancelar reserva que já começou');
  });

  test('CA-4: cancelar às 15h (depois do início) devolve 400', () => {
    const r = cancelarReserva([reservaDaAna()], '1', { responsavel: 'Ana' }, new Date('2026-12-01T15:00:00-03:00'));
    assert.equal(r.status, 400);
    assert.equal(r.erro, 'Não é possível cancelar reserva que já começou');
  });

  test('CA-4: borda, cancelar às 13h59 é aceito (200)', () => {
    const r = cancelarReserva([reservaDaAna()], '1', { responsavel: 'Ana' }, new Date('2026-12-01T13:59:00-03:00'));
    assert.equal(r.status, 200);
    assert.equal(r.reserva.situacao, 'cancelada');
  });

  test('CA-4: ordem das checagens, 409 (já cancelada) vem antes de 400 (já começou)', () => {
    const r = cancelarReserva([reservaDaAna({ situacao: 'cancelada' })], '1', { responsavel: 'Ana' }, new Date('2026-12-01T15:00:00-03:00'));
    assert.equal(r.status, 409);
  });

  test('CA-5: reserva cancelada não conta como conflito; Bruno reserva o mesmo horário (201)', () => {
    const cancelada = reservaDaAna({ situacao: 'cancelada' });
    const r = criarReserva(
      [cancelada],
      pedido({ inicio: cancelada.inicio, fim: cancelada.fim, responsavel: 'Bruno' }),
      AGORA,
    );
    assert.equal(r.status, 201);
    assert.equal(r.reserva.id, 2);
  });
});
