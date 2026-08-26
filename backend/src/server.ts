import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import alunosRoutes from './routes/alunosRoutes.js';
import equipamentosRoutes from './routes/equipamentosRoutes.js';
import emprestimosRoutes from './routes/emprestimosRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/alunos', alunosRoutes);
app.use('/equipamentos', equipamentosRoutes);
app.use('/emprestimos', emprestimosRoutes);
app.use('/dashboard', dashboardRoutes);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
