const express = require('express');
const commentsService = require('../services/commentsService');
const postsService = require('../services/postsService');
const authorsService = require('../services/authorsService');

// mergeParams permite leer el :id del post, que se define al montar el router en app.js
const router = express.Router({ mergeParams: true });

router.get('/', async (req, res) => {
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

router.post('/', async (req, res) => {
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

module.exports = router;