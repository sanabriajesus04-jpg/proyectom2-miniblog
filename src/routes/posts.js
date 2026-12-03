const express = require('express');
const postsService = require('../services/postsService');
const authorsService = require('../services/authorsService');
const commentsService = require('../services/commentsService');

const router = express.Router();

// Revisa los datos de un post. Devuelve un mensaje de error, o null si todo está bien.
function validatePost(body) {
  const { title, content, author_id, published } = body || {};

  if (typeof title !== 'string' || !title.trim()) {
    return 'El título es obligatorio';
  }
  if (typeof content !== 'string' || !content.trim()) {
    return 'El contenido es obligatorio';
  }
  const authorId = Number(author_id);
  if (author_id === undefined || author_id === null || author_id === '' || !Number.isInteger(authorId) || authorId <= 0) {
    return 'El author_id es obligatorio y debe ser un número válido';
  }
  if (published !== undefined && typeof published !== 'boolean') {
    return 'published debe ser true o false';
  }
  return null;
}

router.get('/', async (req, res) => {
  const posts = await postsService.getAll();
  res.status(200).json(posts);
});

router.get('/author/:authorId', async (req, res) => {
  const authorId = Number(req.params.authorId);

  if (!Number.isInteger(authorId) || authorId <= 0) {
    return res.status(400).json({ error: 'ID de autor inválido' });
  }

  const result = await postsService.getByAuthor(authorId);

  if (!result) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(200).json(result);
});

  router.get('/:id/comments', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const comments = await commentsService.getByPost(id);

  if (!comments) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  res.status(200).json(comments);
});

router.post('/:id/comments', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { content, author_id } = req.body || {};

  if (typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'El contenido es obligatorio' });
  }

  const authorId = Number(author_id);
  if (author_id === undefined || author_id === null || author_id === '' || !Number.isInteger(authorId) || authorId <= 0) {
    return res.status(400).json({ error: 'El author_id es obligatorio y debe ser un número válido' });
  }

  const post = await postsService.getById(id);
  if (!post) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  const author = await authorsService.getById(authorId);
  if (!author) {
    return res.status(400).json({ error: 'El autor indicado en author_id no existe' });
  }

  const comment = await commentsService.create({
    post_id: id,
    author_id: authorId,
    content: content.trim(),
  });

  res.status(201).json(comment);
});


router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const post = await postsService.getById(id);

  if (!post) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  res.status(200).json(post);
});

router.post('/', async (req, res) => {
  const error = validatePost(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { title, content, author_id, published } = req.body;

  const author = await authorsService.getById(Number(author_id));
  if (!author) {
    return res.status(400).json({ error: 'El autor indicado en author_id no existe' });
  }

  const post = await postsService.create({
    title: title.trim(),
    content: content.trim(),
    author_id: Number(author_id),
    published,
  });

  res.status(201).json(post);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const error = validatePost(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { title, content, author_id, published } = req.body;

  const author = await authorsService.getById(Number(author_id));
  if (!author) {
    return res.status(400).json({ error: 'El autor indicado en author_id no existe' });
  }

  const post = await postsService.update(id, {
    title: title.trim(),
    content: content.trim(),
    author_id: Number(author_id),
    published,
  });

  if (!post) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  res.status(200).json(post);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const deleted = await postsService.remove(id);

  if (!deleted) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  res.status(204).send();
});

module.exports = router;