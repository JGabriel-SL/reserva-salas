// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

// SPEC-002 · cancelar reserva. O servidor e o array são compartilhados: cada teste cria a
// própria reserva (data/sala exclusiva, sempre futura em relação a 2026-12-01 08h) e usa o id devolvido.
async function criar(sala, dia, responsavel) {
  const resp = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala, inicio: `${dia}T14:00:00-03:00`, fim: `${dia}T16:00:00-03:00`, responsavel }),
  });
  assert.equal(resp.status, 201);
  return resp.json();
}

function cancelar(id, corpo) {
  return fetch(`${base}/reservas/${id}/cancelamento`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

describe('SPEC-002 · cancelar reserva (HTTP)', () => {
  test('CA-1: POST /reservas/:id/cancelamento devolve 200 e GET /reservas mostra a reserva cancelada', async () => {
    const reserva = await criar('lab-1', '2026-12-10', 'Ana');
    assert.equal(reserva.situacao, 'ativa');

    const resp = await cancelar(reserva.id, { responsavel: 'Ana' });
    assert.equal(resp.status, 200);
    const cancelada = await resp.json();
    assert.equal(cancelada.id, reserva.id);
    assert.equal(cancelada.situacao, 'cancelada');

    const lista = await (await fetch(`${base}/reservas`)).json();
    const naLista = lista.find((r) => r.id === reserva.id);
    assert.ok(naLista, 'a reserva cancelada não pode sumir da lista');
    assert.equal(naLista.situacao, 'cancelada');
  });

  test('CA-2: cancelar reserva inexistente devolve 404 (número e texto)', async () => {
    const r99 = await cancelar(99, { responsavel: 'Ana' });
    assert.equal(r99.status, 404);
    assert.deepEqual(await r99.json(), { erro: 'Reserva não encontrada: 99' });

    const rAbc = await cancelar('abc', { responsavel: 'Ana' });
    assert.equal(rAbc.status, 404);
    assert.deepEqual(await rAbc.json(), { erro: 'Reserva não encontrada: abc' });
  });

  test('CA-3: cancelar de novo devolve 409', async () => {
    const reserva = await criar('lab-2', '2026-12-11', 'Ana');
    assert.equal((await cancelar(reserva.id, { responsavel: 'Ana' })).status, 200);

    const resp = await cancelar(reserva.id, { responsavel: 'Ana' });
    assert.equal(resp.status, 409);
    assert.deepEqual(await resp.json(), { erro: 'Reserva já cancelada' });
  });

  test('CA-6: outra pessoa (BRUNO) tenta cancelar e recebe 403; a reserva continua ativa', async () => {
    const reserva = await criar('auditorio', '2026-12-12', 'Ana');

    const resp = await cancelar(reserva.id, { responsavel: 'BRUNO' });
    assert.equal(resp.status, 403);
    assert.deepEqual(await resp.json(), { erro: 'Só o responsável pode cancelar a reserva' });

    const lista = await (await fetch(`${base}/reservas`)).json();
    assert.equal(lista.find((r) => r.id === reserva.id).situacao, 'ativa');
  });

  test('CA-7: pedido sem responsavel devolve 400', async () => {
    const reserva = await criar('lab-1', '2026-12-13', 'Ana');

    const resp = await cancelar(reserva.id, {});
    assert.equal(resp.status, 400);
    assert.deepEqual(await resp.json(), { erro: 'Campos obrigatórios: responsavel' });
  });

  test('CA-5: depois de cancelada pela API, o mesmo horário pode ser reservado por outra pessoa (201)', async () => {
    const reserva = await criar('lab-2', '2026-12-14', 'Ana');
    assert.equal((await cancelar(reserva.id, { responsavel: 'Ana' })).status, 200);

    const nova = await criar('lab-2', '2026-12-14', 'Bruno');
    assert.equal(nova.responsavel, 'Bruno');
    assert.equal(nova.situacao, 'ativa');
  });
});
