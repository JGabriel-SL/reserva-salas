// Regras de reserva de salas (SPEC-001).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];

// Dois intervalos se sobrepõem se um começa antes de o outro terminar.
// Usa < e não <=: horário encostado (16h–18h depois de 14h–16h) não é conflito.
function sobrepoe(reserva, inicio, fim) {
  return inicio < new Date(reserva.fim) && new Date(reserva.inicio) < fim;
}

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };

  // CA-3 (SPEC-001): só é passado se inicio < agora; começar exatamente agora é aceito.
  if (inicio < agora) return { status: 400, erro: 'Não é possível reservar no passado' };

  // CA-2 (SPEC-001): conflito de horário na mesma sala é recusado com 409.
  // Reserva cancelada não conta como conflito (SPEC-002, CA-5).
  const conflito = reservas.find(
    (r) => r.situacao !== 'cancelada' && r.sala === pedido.sala && sobrepoe(r, inicio, fim),
  );
  if (conflito) {
    return {
      status: 409,
      erro: `Conflito de horário: a sala ${pedido.sala} já está reservada de ${conflito.inicio} a ${conflito.fim}`,
    };
  }

  const reserva = {
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
    situacao: 'ativa',
  };
  return { status: 201, reserva };
}

/**
 * Tenta cancelar uma reserva (SPEC-002). Não altera o array recebido: devolve uma cópia.
 * @param {Array} reservas  reservas que já existem
 * @param {string} id       id como veio da URL (texto)
 * @param {object} pedido   { responsavel }
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function cancelarReserva(reservas, id, pedido, agora = new Date()) {
  if (!pedido?.responsavel) return { status: 400, erro: 'Campos obrigatórios: responsavel' };

  const reserva = reservas.find((r) => r.id === Number(id));
  if (!reserva) return { status: 404, erro: `Reserva não encontrada: ${id}` };

  // Nomes comparados em maiúsculas (SPEC-002, CA-6); o nome gravado não muda.
  if (String(pedido.responsavel).toUpperCase() !== String(reserva.responsavel).toUpperCase()) {
    return { status: 403, erro: 'Só o responsável pode cancelar a reserva' };
  }

  if (reserva.situacao === 'cancelada') return { status: 409, erro: 'Reserva já cancelada' };

  if (agora >= new Date(reserva.inicio)) {
    return { status: 400, erro: 'Não é possível cancelar reserva que já começou' };
  }

  return { status: 200, reserva: { ...reserva, situacao: 'cancelada' } };
}
