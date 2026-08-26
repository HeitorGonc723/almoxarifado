import { execute, query, withTransaction } from '../config/database.js';
import { HttpError } from '../utils/httpError.js';

export type EmprestimoStatus = 'ATIVO' | 'DEVOLVIDO';

export type Emprestimo = {
  id: number;
  aluno_id: number;
  equipamento_id: number;
  data_retirada: string | null;
  data_limite_devolucao: string | null;
  data_devolucao: string | null;
  status: EmprestimoStatus;
  observacoes: string | null;
  data_criacao: string;
};

export type EmprestimoDetalhado = Emprestimo & {
  aluno_nome: string;
  aluno_matricula: string;
  equipamento_nome: string;
  equipamento_numero_patrimonio: string;
};

export async function listarEmprestimos(): Promise<EmprestimoDetalhado[]> {
  return query<EmprestimoDetalhado>(`
    SELECT e.*, a.nome AS aluno_nome, a.matricula AS aluno_matricula,
           eq.nome AS equipamento_nome, eq.numero_patrimonio AS equipamento_numero_patrimonio
    FROM emprestimos e
    INNER JOIN alunos a ON a.id = e.aluno_id
    INNER JOIN equipamentos eq ON eq.id = e.equipamento_id
    ORDER BY e.data_criacao DESC
  `);
}

export async function listarEmprestimosAtivos(): Promise<EmprestimoDetalhado[]> {
  return query<EmprestimoDetalhado>(`
    SELECT e.*, a.nome AS aluno_nome, a.matricula AS aluno_matricula,
           eq.nome AS equipamento_nome, eq.numero_patrimonio AS equipamento_numero_patrimonio
    FROM emprestimos e
    INNER JOIN alunos a ON a.id = e.aluno_id
    INNER JOIN equipamentos eq ON eq.id = e.equipamento_id
    WHERE e.status = 'ATIVO'
    ORDER BY e.data_limite_devolucao ASC
  `);
}

export async function listarEmprestimosAtrasados(): Promise<EmprestimoDetalhado[]> {
  return query<EmprestimoDetalhado>(`
    SELECT e.*, a.nome AS aluno_nome, a.matricula AS aluno_matricula,
           eq.nome AS equipamento_nome, eq.numero_patrimonio AS equipamento_numero_patrimonio
    FROM emprestimos e
    INNER JOIN alunos a ON a.id = e.aluno_id
    INNER JOIN equipamentos eq ON eq.id = e.equipamento_id
    WHERE e.status = 'ATIVO'
      AND NOW() > e.data_limite_devolucao
    ORDER BY e.data_limite_devolucao ASC
  `);
}

export async function buscarEmprestimoPorId(id: number): Promise<EmprestimoDetalhado | null> {
  const rows = await query<EmprestimoDetalhado>(`
    SELECT e.*, a.nome AS aluno_nome, a.matricula AS aluno_matricula,
           eq.nome AS equipamento_nome, eq.numero_patrimonio AS equipamento_numero_patrimonio
    FROM emprestimos e
    INNER JOIN alunos a ON a.id = e.aluno_id
    INNER JOIN equipamentos eq ON eq.id = e.equipamento_id
    WHERE e.id = ?
  `, [id]);

  return rows[0] || null;
}

export async function criarEmprestimo(payload: Partial<Emprestimo>): Promise<EmprestimoDetalhado> {
  const alunoId = Number(payload.aluno_id);
  const equipamentoId = Number(payload.equipamento_id);
  const dataLimite = String(payload.data_limite_devolucao || '').trim();
  const observacoes = payload.observacoes ? String(payload.observacoes).trim() : null;

  if (!alunoId || !equipamentoId || !dataLimite) {
    throw new HttpError(400, 'Aluno, equipamento e data limite são obrigatórios.');
  }

  const aluno = await query('SELECT id FROM alunos WHERE id = ?', [alunoId]);
  if (aluno.length === 0) {
    throw new HttpError(404, 'Aluno não encontrado.');
  }

  const equipamento = await query('SELECT id, status FROM equipamentos WHERE id = ?', [equipamentoId]);
  if (equipamento.length === 0) {
    throw new HttpError(404, 'Equipamento não encontrado.');
  }

  if (equipamento[0].status !== 'DISPONIVEL') {
    throw new HttpError(409, 'Equipamento não está disponível para empréstimo.');
  }

  const dataRetirada = new Date();
  const result = await withTransaction(async (connection) => {
    const [insertResult] = await connection.execute(
      `INSERT INTO emprestimos (aluno_id, equipamento_id, data_retirada, data_limite_devolucao, status, observacoes, data_criacao)
       VALUES (?, ?, NOW(), ?, 'ATIVO', ?, NOW())`,
      [alunoId, equipamentoId, dataLimite, observacoes]
    );

    await connection.execute(
      'UPDATE equipamentos SET status = ? WHERE id = ?',
      ['EMPRESTADO', equipamentoId]
    );

    return insertResult;
  });

  const emprestimoId = Number(result.insertId);
  const emprestimo = await buscarEmprestimoPorId(emprestimoId);
  if (!emprestimo) {
    throw new HttpError(500, 'Erro ao registrar empréstimo.');
  }

  return emprestimo;
}

export async function registrarDevolucao(id: number): Promise<EmprestimoDetalhado> {
  const emprestimo = await buscarEmprestimoPorId(id);
  if (!emprestimo) {
    throw new HttpError(404, 'Empréstimo não encontrado.');
  }

  if (emprestimo.status !== 'ATIVO') {
    throw new HttpError(409, 'Este empréstimo já foi devolvido.');
  }

  const equipamentoId = emprestimo.equipamento_id;

  await withTransaction(async (connection) => {
    await connection.execute(
      'UPDATE emprestimos SET data_devolucao = NOW(), status = ? WHERE id = ?',
      ['DEVOLVIDO', id]
    );

    await connection.execute(
      'UPDATE equipamentos SET status = ? WHERE id = ?',
      ['DISPONIVEL', equipamentoId]
    );
  });

  const atualizado = await buscarEmprestimoPorId(id);
  if (!atualizado) {
    throw new HttpError(500, 'Erro ao registrar devolução.');
  }

  return atualizado;
}

export async function obterDashboard() {
  const totalAlunos = await query('SELECT COUNT(*) AS total FROM alunos');
  const totalEquipamentos = await query('SELECT COUNT(*) AS total FROM equipamentos');
  const totalDisponiveis = await query('SELECT COUNT(*) AS total FROM equipamentos WHERE status = "DISPONIVEL"');
  const totalEmprestados = await query('SELECT COUNT(*) AS total FROM equipamentos WHERE status = "EMPRESTADO"');
  const totalManutencao = await query('SELECT COUNT(*) AS total FROM equipamentos WHERE status = "MANUTENCAO"');
  const emprestimosAtivos = await query('SELECT COUNT(*) AS total FROM emprestimos WHERE status = "ATIVO"');
  const emprestimosAtrasados = await query(`SELECT COUNT(*) AS total FROM emprestimos WHERE status = "ATIVO" AND NOW() > data_limite_devolucao`);

  return {
    totalAlunos: Number(totalAlunos[0]?.total || 0),
    totalEquipamentos: Number(totalEquipamentos[0]?.total || 0),
    equipamentosDisponiveis: Number(totalDisponiveis[0]?.total || 0),
    equipamentosEmprestados: Number(totalEmprestados[0]?.total || 0),
    equipamentosManutencao: Number(totalManutencao[0]?.total || 0),
    emprestimosAtivos: Number(emprestimosAtivos[0]?.total || 0),
    emprestimosAtrasados: Number(emprestimosAtrasados[0]?.total || 0),
    atrasados: await listarEmprestimosAtrasados(),
  };
}
