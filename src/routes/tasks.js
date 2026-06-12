import express from 'express';
import { createError } from '../middlewares/error-handler.js';
import { validateTask } from '../validators/taskValidator.js';
const router = express.Router();

//* Base de datos en memoria.
let tasks = [];
let nextId = 1; // Contador para IDs únicos

// ─────────────────────────────────────────
//? GET /tasks — Obtener todas las tareas
// ─────────────────────────────────────────
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: tasks,
    count: tasks.length,
  });
});

// ─────────────────────────────────────────
//? GET /tasks/:id — Obtener una tarea por ID
// ─────────────────────────────────────────
router.get('/:id', (req, res, next) => {
  const id = parseInt(req.params.id);

  //* Validamos que el ID sea un número válido
  if (isNaN(id)) {
    return next(createError(400, 'Invalid task ID'));
  }

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return next(createError(404, `Task with ID ${id} not found`));
  }

  res.json({ success: true, data: task });
});

// ─────────────────────────────────────────
//? POST /tasks — Crear una nueva tarea
// ─────────────────────────────────────────
router.post('/', (req, res, next) => {
  //* 1. Validamos los datos de entrada
  const errors = validateTask(req.body);

  //* 2. Si hay errores, los respondemos inmediatamente
  if (errors.length > 0) {
    return next(createError(400, errors.join(', ')));
  }

  //* 3. Si los datos son válidos, creamos la tarea
  const newTask = {
    id: nextId++,
    title: req.body.title.trim(),
    priority: req.body.priority || 'medium', // valor por defecto
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);

  //* 201 Created — el status correcto cuando se crea un recurso
  res.status(201).json({ success: true, data: newTask });
});

// ─────────────────────────────────────────
//? PUT /tasks/:id — Actualizar una tarea
// ─────────────────────────────────────────
router.put('/:id', (req, res, next) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return next(createError(400, 'Invalid task ID'));
  }

  const taskIndex = tasks.findIndex((t) => t.id === id);

  if (taskIndex === -1) {
    return next(createError(404, `Task with ID ${id} not found`));
  }

  //* Validamos como update — los campos son opcionales
  const errors = validateTask(req.body, true);
  if (errors.length > 0) {
    return next(createError(400, errors.join(', ')));
  }

  //* Actualizamos solo los campos que llegaron
  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...(req.body.title && { title: req.body.title.trim() }),
    ...(req.body.priority && { priority: req.body.priority }),
    ...(req.body.completed !== undefined && { completed: req.body.completed }),
    updatedAt: new Date().toISOString(),
  };

  res.json({ success: true, data: tasks[taskIndex] });
});

// ─────────────────────────────────────────
//? DELETE /tasks/:id — Eliminar una tarea
// ─────────────────────────────────────────
router.delete('/:id', (req, res, next) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return next(createError(400, 'Invalid task ID'));
  }

  const taskIndex = tasks.findIndex((t) => t.id === id);

  if (taskIndex === -1) {
    return next(createError(404, `Task with ID ${id} not found`));
  }

  //* Removemos la tarea del array
  tasks.splice(taskIndex, 1);

  //* 200 con mensaje de confirmación (también es válido usar 204 sin body)
  res.json({ success: true, message: `Task ${id} deleted successfully` });
});

//* Exportamos también el array tasks para poder resetearlo en los tests
export { router, tasks };
export const resetTasks = () => { tasks = []; nextId = 1; };