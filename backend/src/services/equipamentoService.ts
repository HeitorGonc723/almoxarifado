import { execute, query } from '../config/database.js';
import { HttpError } from '../utils/httpError.js';

export type EquipamentoStatus = 'DISPONIVEL' | 'EMPRESTADO' | 'MANUTENCAO';

export type Equipamento = {
  id: number;
  nome: string;
  numero_patrimonio: string;
  status: EquipamentoStatus;
  data_criacao: string;
};

export async function listarEquipamentos(): Promise<Equipamento[]> {
  return query<Equipamento>('SELECT * FROM equipamentos ORDER BY data_criacao DESC');
}

export async function listarEquipamentosDisponiveis(): Promise<Equipamento[]> {
  return query<Equipamento>('SELECT * FROM equipamentos WHERE status = "DISPONIVEL" ORDER BY nome');
}

export async function buscarEquipamentoPorId(id: number): Promise<Equipamento | null> {
  const rows = await query<Equipamento>('SELECT * FROM equipamentos WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function criarEquipamento(payload: Partial<Equipamento>): Promise<Equipamento> {
  const nome = String(payload.nome || '').trim();
  const numeroPatrimonio = String(payload.numero_patrimonio || '').trim();
  const status = String(payload.status || 'DISPONIVEL').toUpperCase();

  if (!nome || !numeroPatrimonio) {
    throw new HttpError(400, 'Nome e número de patrimônio são obrigatórios.');
  }

  if (!['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'].includes(status)) {
    throw new HttpError(400, 'Status inválido.');
  }

  const existente = await query<Equipamento>('SELECT id FROM equipamentos WHERE numero_patrimonio = ?', [numeroPatrimonio]);
  if (existente.length > 0) {
    throw new HttpError(409, 'Número de patrimônio já cadastrado.');
  }

  const result = await execute(
    'INSERT INTO equipamentos (nome, numero_patrimonio, status, data_criacao) VALUES (?, ?, ?, NOW())',
    [nome, numeroPatrimonio, status]
  );

  const id = Number(result.insertId);
  const equipamento = await buscarEquipamentoPorId(id);
  if (!equipamento) {
    throw new HttpError(500, 'Erro ao criar equipamento.');
  }

  return equipamento;
}

export async function atualizarEquipamento(id: number, payload: Partial<Equipamento>): Promise<Equipamento> {
  const equipamentoAtual = await buscarEquipamentoPorId(id);
  if (!equipamentoAtual) {
    throw new HttpError(404, 'Equipamento não encontrado.');
  }

  const nome = String(payload.nome || equipamentoAtual.nome).trim();
  const numeroPatrimonio = String(payload.numero_patrimonio || equipamentoAtual.numero_patrimonio).trim();

  if (!nome || !numeroPatrimonio) {
    throw new HttpError(400, 'Nome e número de patrimônio são obrigatórios.');
  }

  const existente = await query<Equipamento>('SELECT id FROM equipamentos WHERE numero_patrimonio = ? AND id != ?', [numeroPatrimonio, id]);
  if (existente.length > 0) {
    throw new HttpError(409, 'Número de patrimônio já cadastrado para outro equipamento.');
  }

  await execute('UPDATE equipamentos SET nome = ?, numero_patrimonio = ? WHERE id = ?', [nome, numeroPatrimonio, id]);

  const atualizado = await buscarEquipamentoPorId(id);
  if (!atualizado) {
    throw new HttpError(500, 'Erro ao atualizar equipamento.');
  }

  return atualizado;
}

export async function atualizarStatusEquipamento(id: number, status: string): Promise<Equipamento> {
  const equipamento = await buscarEquipamentoPorId(id);
  if (!equipamento) {
    throw new HttpError(404, 'Equipamento não encontrado.');
  }

  const statusNormalizado = status.toUpperCase();
  if (!['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'].includes(statusNormalizado)) {
    throw new HttpError(400, 'Status inválido.');
  }

  await execute('UPDATE equipamentos SET status = ? WHERE id = ?', [statusNormalizado, id]);

  const atualizado = await buscarEquipamentoPorId(id);
  if (!atualizado) {
    throw new HttpError(500, 'Erro ao atualizar status do equipamento.');
  }

  return atualizado;
}

export async function excluirEquipamento(id: number): Promise<void> {
  const equipamento = await buscarEquipamentoPorId(id);
  if (!equipamento) {
    throw new HttpError(404, 'Equipamento não encontrado.');
  }

  const emprestimosAtivos = await query<{ qtd: number }>(
    'SELECT COUNT(*) AS qtd FROM emprestimos WHERE equipamento_id = ? AND status = "ATIVO"',
    [id]
  );

  if (Number(emprestimosAtivos[0]?.qtd || 0) > 0) {
    throw new HttpError(409, 'Não é possível excluir equipamento com empréstimos ativos.');
  }

  await execute('DELETE FROM equipamentos WHERE id = ?', [id]);
}
