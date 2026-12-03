const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

// Email único por ejecución, para que los tests se puedan repetir sin choques
const unique = Date.now();
const testEmail = `test-${unique}@example.com`;

let authorId;
let postId;

afterAll(async () => {
  // Borrar el author de prueba también borra sus posts (ON DELETE CASCADE)
  if (authorId) {
    await pool.query('DELETE FROM authors WHERE id = $1', [authorId]);
  }
  await pool.end();
});

describe('Authors', () => {
  test('POST /authors crea un author (201)', async () => {
    const res = await request(app)
      .post('/authors')
      .send({ name: 'Autor Test', email: testEmail, bio: 'Creado por los tests' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.name).toBe('Autor Test');
    authorId = res.body.id;
  });

  test('POST /authors con email repetido responde 409', async () => {
    const res = await request(app)
      .post('/authors')
      .send({ name: 'Otro Autor', email: testEmail });

    expect(res.status).toBe(409);
  });

  test('GET /authors/:id devuelve el author creado (200)', async () => {
    const res = await request(app).get(`/authors/${authorId}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(testEmail);
  });

  test('GET /authors devuelve la lista de authors (200)', async () => {
    const res = await request(app).get('/authors');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((author) => author.id === authorId)).toBe(true);
  });

  test('PUT /authors/:id actualiza el author (200)', async () => {
    const res = await request(app)
      .put(`/authors/${authorId}`)
      .send({ name: 'Autor Actualizado', email: testEmail, bio: 'Bio actualizada' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Autor Actualizado');
    expect(res.body.bio).toBe('Bio actualizada');
  });

  test('DELETE /authors/:id elimina un author (204)', async () => {
    // Se crea un author aparte para no borrar el que usan los tests de posts
    const created = await request(app)
      .post('/authors')
      .send({ name: 'Autor a Eliminar', email: `eliminar-${unique}@example.com` });

    const res = await request(app).delete(`/authors/${created.body.id}`);

    expect(res.status).toBe(204);
  });

  test('GET /authors/:id inexistente responde 404', async () => {
    const res = await request(app).get('/authors/999999');

    expect(res.status).toBe(404);
  });

  test('GET /authors/:id con id inválido responde 400', async () => {
    const res = await request(app).get('/authors/abc');

    expect(res.status).toBe(400);
  });

  test('POST /authors sin nombre responde 400', async () => {
    const res = await request(app)
      .post('/authors')
      .send({ name: '', email: `sin-nombre-${unique}@example.com` });

    expect(res.status).toBe(400);
  });

  test('POST /authors sin email responde 400', async () => {
    const res = await request(app)
      .post('/authors')
      .send({ name: 'Autor Sin Email' });

    expect(res.status).toBe(400);
  });

  test('PUT /authors/:id inexistente responde 404', async () => {
    const res = await request(app)
      .put('/authors/999999')
      .send({ name: 'Nadie', email: `nadie-${unique}@example.com` });

    expect(res.status).toBe(404);
  });
});

describe('Posts', () => {
  test('POST /posts crea un post (201)', async () => {
    const res = await request(app)
      .post('/posts')
      .send({
        title: 'Post de prueba',
        content: 'Contenido de prueba',
        author_id: authorId,
        published: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Post de prueba');
    expect(res.body.author_id).toBe(authorId);
    postId = res.body.id;
  });

  test('POST /posts sin título responde 400', async () => {
    const res = await request(app)
      .post('/posts')
      .send({ title: '', content: 'Algo', author_id: authorId });

    expect(res.status).toBe(400);
  });

  test('DELETE /posts/:id elimina el post (204)', async () => {
    const res = await request(app).delete(`/posts/${postId}`);

    expect(res.status).toBe(204);
  });
});

describe('Recursos inexistentes', () => {
  test('DELETE /posts/:id inexistente responde 404', async () => {
    const res = await request(app).delete('/posts/999999');

    expect(res.status).toBe(404);
  });

  test('DELETE /authors/:id inexistente responde 404', async () => {
    const res = await request(app).delete('/authors/999999');

    expect(res.status).toBe(404);
  });
});