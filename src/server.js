import express from 'express';
import { createError, errorHandler } from './middlewares/error-handler.js';
import { router as tasksRouter } from './routes/tasks.js';

const app = express();

//* Middleware para parsear JSON — sin esto, req.body es undefined
app.use(express.json());

//* Ruta de health check — útil para saber si el servidor está vivo
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

//* Rutas de la API
app.use('/tasks', tasksRouter);

//* Manejo de rutas no existentes — va después de las rutas, antes del error handler
app.use((req, res, next) => {
  next(createError(404, `Route ${req.method} ${req.path} not found`));
});

//* Error handler — SIEMPRE al final
console.log(errorHandler)
app.use(errorHandler)

export default app;