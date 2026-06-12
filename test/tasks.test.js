import request from 'supertest';
import { beforeEach, describe, expect, test } from 'vitest';
import { resetTasks } from '../src/routes/tasks.js';
import app from '../src/server';

// ─────────────────────────────────────────
//? CONFIGURACIÓN DE LOS TESTS
// ─────────────────────────────────────────

//* beforeEach se ejecuta ANTES de cada test.
//* Reseteamos las tareas para que cada test empiece con un estado limpio.
//* Los tests no deben depender entre sí.
beforeEach(() => {
  resetTasks();
});

// ─────────────────────────────────────────
//? TESTS: GET /tasks
// ─────────────────────────────────────────

describe('GET /tasks', () => {
  test('should return an empty array when there are no tasks', async () => {
    const response = await request(app).get('/tasks');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual([]);
    expect(response.body.count).toBe(0);
  });

  test('should return all tasks', async () => {
    //* Primero creamos una tarea
    await request(app)
      .post('/tasks')
      .send({ title: 'Test task', priority: 'high' });

    const response = await request(app).get('/tasks');

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.count).toBe(1);
  });
});

// ─────────────────────────────────────────
//? TESTS: POST /tasks
// ─────────────────────────────────────────

describe('POST /tasks', () => {
  test('should create a task with valid data', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'Comprar mercado', priority: 'high' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe('Comprar mercado');
    expect(response.body.data.priority).toBe('high');
    expect(response.body.data.completed).toBe(false);
    expect(response.body.data.id).toBeDefined();
  });

  test('should create a task with default priority when not provided', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea sin prioridad' });

    expect(response.status).toBe(201);
    expect(response.body.data.priority).toBe('medium');
  });

  test('should return 400 when title is missing', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ priority: 'low' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('Title is required');
  });

  test('should return 400 when title is too short', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'ab' }); // menos de 3 caracteres

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('at least 3 characters');
  });

  test('should return 400 when priority is invalid', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea válida', priority: 'urgente' });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Priority must be one of');
  });

  test('should return 400 when body is empty', async () => {
    const response = await request(app).post('/tasks').send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});

// ─────────────────────────────────────────
//? TESTS: GET /tasks/:id
// ─────────────────────────────────────────

describe('GET /tasks/:id', () => {
  test('should return a task by ID', async () => {
    // Creamos la tarea primero
    const created = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea de prueba' });

    const taskId = created.body.data.id;

    const response = await request(app).get(`/tasks/${taskId}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(taskId);
    expect(response.body.data.title).toBe('Tarea de prueba');
  });

  test('should return 404 when task does not exist', async () => {
    const response = await request(app).get('/tasks/9999');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test('should return 400 when ID is not a number', async () => {
    const response = await request(app).get('/tasks/abc');

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Invalid task ID');
  });
});

// ─────────────────────────────────────────
//? TESTS: PUT /tasks/:id
// ─────────────────────────────────────────

describe('PUT /tasks/:id', () => {
  test('should update a task successfully', async () => {
    const created = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea original' });

    const taskId = created.body.data.id;

    const response = await request(app)
      .put(`/tasks/${taskId}`)
      .send({ title: 'Tarea actualizada', completed: true });

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe('Tarea actualizada');
    expect(response.body.data.completed).toBe(true);
  });

  test('should return 404 when updating a non-existent task', async () => {
    const response = await request(app)
      .put('/tasks/9999')
      .send({ title: 'No existe' });

    expect(response.status).toBe(404);
  });

  test('should return 400 when completed is not a boolean', async () => {
    const created = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea para update' });

    const taskId = created.body.data.id;

    const response = await request(app)
      .put(`/tasks/${taskId}`)
      .send({ completed: 'yes' }); // string, no boolean

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Completed must be a boolean');
  });
});

// ─────────────────────────────────────────
//? TESTS: DELETE /tasks/:id
// ─────────────────────────────────────────

describe('DELETE /tasks/:id', () => {
  test('should delete a task successfully', async () => {
    const created = await request(app)
      .post('/tasks')
      .send({ title: 'Tarea a eliminar' });

    const taskId = created.body.data.id;

    const deleteResponse = await request(app).delete(`/tasks/${taskId}`);
    expect(deleteResponse.status).toBe(200);

    //* Verificamos que ya no existe
    const getResponse = await request(app).get(`/tasks/${taskId}`);
    expect(getResponse.status).toBe(404);
  });

  test('should return 404 when deleting a non-existent task', async () => {
    const response = await request(app).delete('/tasks/9999');
    expect(response.status).toBe(404);
  });
});