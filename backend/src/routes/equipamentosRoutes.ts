import { Router } from 'express';
import {
  atualizarEquipamento,
  atualizarStatusEquipamento,
  buscarEquipamentoPorId,
  criarEquipamento,
  excluirEquipamento,
  listarEquipamentos,
  listarEquipamentosDisponiveis,
} from '../services/equipamentoService.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const equipamentos = await listarEquipamentos();
    res.json(equipamentos);
  } catch (error) {
    next(error);
  }
});

router.get('/disponiveis', async (_req, res, next) => {
  try {
    const equipamentos = await listarEquipamentosDisponiveis();
    res.json(equipamentos);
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

    const equipamento = await buscarEquipamentoPorId(id);
    if (!equipamento) {
      throw new HttpError(404, 'Equipamento não encontrado.');
    }

    res.json(equipamento);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const equipamento = await criarEquipamento(req.body ?? {});
    res.status(201).json(equipamento);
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

    const equipamento = await atualizarEquipamento(id, req.body ?? {});
    res.json(equipamento);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw new HttpError(400, 'ID inválido.');
    }

    const equipamento = await atualizarStatusEquipamento(id, req.body?.status ?? '');
    res.json(equipamento);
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

    await excluirEquipamento(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
