import { Router } from 'express';
import {
  buscarEmprestimoPorId,
  criarEmprestimo,
  listarEmprestimos,
  listarEmprestimosAtivos,
  listarEmprestimosAtrasados,
  registrarDevolucao,
} from '../services/emprestimoService.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const emprestimos = await listarEmprestimos();
    res.json(emprestimos);
  } catch (error) {
    next(error);
  }
});

router.get('/ativos', async (_req, res, next) => {
  try {
    const emprestimos = await listarEmprestimosAtivos();
    res.json(emprestimos);
  } catch (error) {
    next(error);
  }
});

router.get('/atrasados', async (_req, res, next) => {
  try {
    const atrasados = await listarEmprestimosAtrasados();
    res.json(atrasados);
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

    const emprestimo = await buscarEmprestimoPorId(id);
    if (!emprestimo) {
      throw new HttpError(404, 'Empréstimo não encontrado.');
    }

    res.json(emprestimo);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const emprestimo = await criarEmprestimo(req.body ?? {});
    res.status(201).json(emprestimo);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/devolucao', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw new HttpError(400, 'ID inválido.');
    }

    const devolucao = await registrarDevolucao(id);
    res.json(devolucao);
  } catch (error) {
    next(error);
  }
});

export default router;
