import { Router } from 'express';
import { buscarAlunoPorId, criarAluno, excluirAluno, listarAlunos, atualizarAluno } from '../services/alunoService.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const alunos = await listarAlunos();
    res.json(alunos);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw new HttpError(400, 'ID inválido.');
    }

    const aluno = await buscarAlunoPorId(id);
    if (!aluno) {
      throw new HttpError(404, 'Aluno não encontrado.');
    }

    res.json(aluno);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const aluno = await criarAluno(req.body ?? {});
    res.status(201).json(aluno);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw new HttpError(400, 'ID inválido.');
    }

    const aluno = await atualizarAluno(id, req.body ?? {});
    res.json(aluno);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw new HttpError(400, 'ID inválido.');
    }

    await excluirAluno(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
