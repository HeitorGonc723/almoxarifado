import { Router } from 'express';
import { obterDashboard } from '../services/emprestimoService.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const dashboard = await obterDashboard();
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
});

export default router;
