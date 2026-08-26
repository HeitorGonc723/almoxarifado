import { execute, query } from '../config/database.js';
import { HttpError } from '../utils/httpError.js';

export type Aluno = {
  id: number;
  nome: string;
  matricula: string;
  data_criacao: string;
};

export async function listarAlunos(): Promise<Aluno[]> {
  return query<Aluno>(`SELECT * FROM alunos ORDER BY data_criacao DESC`);
}

export async function buscarAlunoPorId(id: number): Promise<Aluno | null> {
  const rows = await query<Aluno>('SELECT * FROM alunos WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function criarAluno(payload: Partial<Aluno>): Promise<Aluno> {
  const nome = String(payload.nome || '').trim();
  const matricula = String(payload.matricula || '').trim();

  if (!nome || !matricula) {
    throw new HttpError(400, 'Nome e matrícula são obrigatórios.');
  }

  const existente = await query<Aluno>('SELECT id FROM alunos WHERE matricula = ?', [matricula]);
  if (existente.length > 0) {
    throw new HttpError(409, 'Já existe um aluno com esta matrícula.');
  }

  const result = await execute(
    'INSERT INTO alunos (nome, matricula, data_criacao) VALUES (?, ?, NOW())',
    [nome, matricula]
  );

  const id = Number(result.insertId);
  const aluno = await buscarAlunoPorId(id);
  if (!aluno) {
    throw new HttpError(500, 'Erro ao criar aluno.');
  }

  return aluno;
}

export async function atualizarAluno(id: number, payload: Partial<Aluno>): Promise<Aluno> {
  const nome = String(payload.nome || '').trim();
  const matricula = String(payload.matricula || '').trim();

  const alunoAtual = await buscarAlunoPorId(id);
  if (!alunoAtual) {
    throw new HttpError(404, 'Aluno não encontrado.');
  }

  if (!nome || !matricula) {
    throw new HttpError(400, 'Nome e matrícula são obrigatórios.');
  }

  const existente = await query<Aluno>('SELECT id FROM alunos WHERE matricula = ? AND id != ?', [matricula, id]);
  if (existente.length > 0) {
    throw new HttpError(409, 'Já existe outro aluno com esta matrícula.');
  }

  await execute('UPDATE alunos SET nome = ?, matricula = ? WHERE id = ?', [nome, matricula, id]);

  const alunoAtualizado = await buscarAlunoPorId(id);
  if (!alunoAtualizado) {
    throw new HttpError(500, 'Erro ao atualizar aluno.');
  }

  return alunoAtualizado;
}

export async function excluirAluno(id: number): Promise<void> {
  const aluno = await buscarAlunoPorId(id);
  if (!aluno) {
    throw new HttpError(404, 'Aluno não encontrado.');
  }

  const emprestimosAtivos = await query<{ qtd: number }>(
    'SELECT COUNT(*) AS qtd FROM emprestimos WHERE aluno_id = ? AND status = "ATIVO"',
    [id]
  );

  if (Number(emprestimosAtivos[0]?.qtd || 0) > 0) {
    throw new HttpError(409, 'Não é possível excluir aluno com empréstimos ativos.');
  }

  await execute('DELETE FROM alunos WHERE id = ?', [id]);
}
